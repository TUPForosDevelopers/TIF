using MyApp.Domain.Exceptions;
using System.Text.RegularExpressions;

namespace MyApp.Domain.ValueObjects;

public sealed record PasswordHash
{
    public string Value { get; }
    private PasswordHash(string value)
    {
        Value = value;
    }
public static PasswordHash Create(string value)
{
    if (string.IsNullOrWhiteSpace(value))
        throw new DomainValidationException("Password Hash cannot be empty.");
    if (!Regex.IsMatch(value, @"^\$2[abxy]\$\d{2}\$[./A-Za-z0-9]{53}$"))
        throw new DomainValidationException("Password hash has an invalid format.");
    return new PasswordHash(value);
}
    public override string ToString() => Value;
}

