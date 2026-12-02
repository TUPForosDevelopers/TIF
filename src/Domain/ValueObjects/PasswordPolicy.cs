using System.Text.RegularExpressions;
using MyApp.Domain.Exceptions;

namespace MyApp.Domain.ValueObjects;

public static class PasswordPolicy
{
    public static void Validate(string? plainPassword)
    {
        if (string.IsNullOrWhiteSpace(plainPassword))
            throw new DomainValidationException("Password cannot be empty.");
        if (plainPassword.Length < 12)
            throw new DomainValidationException("The password is too short. It must be at least 12 characters.");
        if (plainPassword.Length > 64)
            throw new DomainValidationException("The password is too long. It must be at most 64 characters.");
        if (Regex.IsMatch(plainPassword, @"^\d+$"))
            throw new DomainValidationException("The password cannot consist only of numbers. It must contain letters and/or special characters.");
    }
}