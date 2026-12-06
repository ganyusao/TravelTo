package com.nhattVim.TravelTo.auth.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.nhattVim.TravelTo.auth.dto.AuthResponse;
import com.nhattVim.TravelTo.auth.dto.EmailPasswordLoginRequest;
import com.nhattVim.TravelTo.auth.dto.GoogleAuthRequest;
import com.nhattVim.TravelTo.auth.dto.RegisterRequest;
import com.nhattVim.TravelTo.common.exception.BadRequestException;
import com.nhattVim.TravelTo.config.properties.GoogleProperties;
import com.nhattVim.TravelTo.config.properties.SecurityProperties;
import com.nhattVim.TravelTo.security.JwtService;
import com.nhattVim.TravelTo.user.entity.AuthProvider;
import com.nhattVim.TravelTo.user.entity.User;
import com.nhattVim.TravelTo.user.entity.UserRole;
import com.nhattVim.TravelTo.user.repository.UserRepository;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Service
public class GoogleAuthService {

  private final UserRepository userRepository;
  private final SecurityProperties securityProperties;
  private final GoogleProperties googleProperties;
  private final JwtService jwtService;
  private final PasswordEncoder passwordEncoder;
  private final RestClient restClient;

  public GoogleAuthService(
      UserRepository userRepository,
      SecurityProperties securityProperties,
      GoogleProperties googleProperties,
      JwtService jwtService,
      PasswordEncoder passwordEncoder,
      RestClient.Builder restClientBuilder) {
    this.userRepository = userRepository;
    this.securityProperties = securityProperties;
    this.googleProperties = googleProperties;
    this.jwtService = jwtService;
    this.passwordEncoder = passwordEncoder;
    this.restClient = restClientBuilder.build();
  }

  public AuthResponse authenticate(GoogleAuthRequest request) {
    GoogleTokenInfo tokenInfo = verifyToken(request.idToken());
    if (tokenInfo.email() == null || tokenInfo.email().isBlank()) {
      throw new BadRequestException("Google token không chứa email hợp lệ");
    }
    if (!"true".equalsIgnoreCase(tokenInfo.emailVerified())) {
      throw new BadRequestException("Email Google chưa được xác thực");
    }

    User user = userRepository.findByEmailIgnoreCase(tokenInfo.email())
        .map(existing -> updateExistingUser(existing, tokenInfo))
        .orElseGet(() -> createUser(tokenInfo));
    if (user.isLocked()) {
      throw new BadRequestException("Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ hỗ trợ.");
    }
    user = syncRoleByAdminEmail(user);

    String accessToken = jwtService.generateToken(user.getEmail());
    return toAuthResponse(user, accessToken);
  }

  public AuthResponse register(RegisterRequest request) {
    String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
    if (userRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
      throw new BadRequestException("Email này đã được đăng ký trong hệ thống");
    }

    UserRole role = isAdminEmail(normalizedEmail) ? UserRole.ADMIN : UserRole.USER;
    User user = User.builder()
        .email(normalizedEmail)
        .fullName(request.fullName().trim())
        .phone(request.phone() != null && !request.phone().isBlank() ? request.phone().trim() : null)
        .provider(AuthProvider.LOCAL)
        .providerUserId("local:" + normalizedEmail)
        .passwordHash(passwordEncoder.encode(request.password()))
        .role(role)
        .locked(false)
        .build();

    user = userRepository.save(user);
    String accessToken = jwtService.generateToken(user.getEmail());
    return toAuthResponse(user, accessToken);
  }

  public AuthResponse authenticateWithPassword(EmailPasswordLoginRequest request) {
    String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
    User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
        .orElseThrow(() -> new BadRequestException("Email hoặc mật khẩu không chính xác"));

    if (user.isLocked()) {
      throw new BadRequestException("Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ hỗ trợ.");
    }

    if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
      throw new BadRequestException("Tài khoản chưa thiết lập mật khẩu. Vui lòng đăng nhập Google trước");
    }

    if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
      throw new BadRequestException("Email hoặc mật khẩu không chính xác");
    }

    user = syncRoleByAdminEmail(user);

    String accessToken = jwtService.generateToken(user.getEmail());
    return toAuthResponse(user, accessToken);
  }

  public void createPassword(String email, String rawPassword) {
    User user = userRepository.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new BadRequestException("Không tìm thấy tài khoản để thiết lập mật khẩu"));

    if (user.getPasswordHash() != null && !user.getPasswordHash().isBlank()) {
      throw new BadRequestException("Tài khoản đã thiết lập mật khẩu trước đó");
    }

    user.setPasswordHash(passwordEncoder.encode(rawPassword));
    userRepository.save(user);
  }

  private GoogleTokenInfo verifyToken(String idToken) {
    try {
      GoogleTokenInfo tokenInfo = restClient.get()
          .uri(googleProperties.tokenInfoUrl() + "?id_token={idToken}", idToken)
          .retrieve()
          .body(GoogleTokenInfo.class);

      if (tokenInfo == null || tokenInfo.subject() == null || tokenInfo.subject().isBlank()) {
        throw new BadRequestException("Google token không hợp lệ");
      }
      return tokenInfo;
    } catch (RestClientException ex) {
      throw new BadRequestException("Không thể xác thực Google token");
    }
  }

  private User updateExistingUser(User user, GoogleTokenInfo tokenInfo) {
    if (user.getFullName() == null || user.getFullName().isBlank()) {
      user.setFullName(normalizeName(tokenInfo.name(), user.getEmail()));
    }
    if ((user.getAvatarUrl() == null || user.getAvatarUrl().isBlank()) && tokenInfo.picture() != null) {
      user.setAvatarUrl(tokenInfo.picture());
    }
    if (user.getProvider() == null) {
      user.setProvider(AuthProvider.GOOGLE);
    }
    if (user.getProviderUserId() == null || user.getProviderUserId().isBlank()) {
      user.setProviderUserId(tokenInfo.subject());
    }
    if (isAdminEmail(user.getEmail())) {
      user.setRole(UserRole.ADMIN);
    }
    return userRepository.save(user);
  }

  private User createUser(GoogleTokenInfo tokenInfo) {
    UserRole role = isAdminEmail(tokenInfo.email()) ? UserRole.ADMIN : UserRole.USER;
    User user = User.builder()
        .email(tokenInfo.email().trim().toLowerCase(Locale.ROOT))
        .fullName(normalizeName(tokenInfo.name(), tokenInfo.email()))
        .avatarUrl(tokenInfo.picture())
        .provider(AuthProvider.GOOGLE)
        .providerUserId(tokenInfo.subject())
        .role(role)
        .build();
    return userRepository.save(user);
  }

  private AuthResponse toAuthResponse(User user, String accessToken) {
    return new AuthResponse(
        accessToken,
        new AuthResponse.UserInfo(
            user.getId(),
            user.getEmail(),
            user.getFullName(),
            user.getAvatarUrl(),
            user.getRole().name(),
            user.getPasswordHash() != null && !user.getPasswordHash().isBlank()));
  }

  private User syncRoleByAdminEmail(User user) {
    if (isAdminEmail(user.getEmail()) && user.getRole() != UserRole.ADMIN) {
      user.setRole(UserRole.ADMIN);
      return userRepository.save(user);
    }
    return user;
  }

  private String normalizeName(String name, String email) {
    if (name != null && !name.isBlank()) {
      return name.trim();
    }
    return email;
  }

  private boolean isAdminEmail(String email) {
    if (securityProperties.adminEmails() == null || email == null || email.isBlank()) {
      return false;
    }
    String normalizedEmail = email.trim();
    return securityProperties.adminEmails().stream()
        .filter(item -> item != null && !item.isBlank())
        .anyMatch(adminEmail -> adminEmail.trim().equalsIgnoreCase(normalizedEmail));
  }

  private record GoogleTokenInfo(
      @JsonProperty("sub") String subject,
      String email,
      @JsonProperty("email_verified") String emailVerified,
      String name,
      String picture) {
  }
}
