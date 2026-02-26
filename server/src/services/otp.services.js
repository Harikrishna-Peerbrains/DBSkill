export async function requestMockOtp(uid) {
  // Simulating third-party API call - replace with actual API call in production
  return {
    success: true,
    otp: [0, 0, 0, 0],
    message: "Mock OTP generated",
  };
}