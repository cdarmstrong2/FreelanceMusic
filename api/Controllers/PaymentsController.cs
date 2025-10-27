using Microsoft.AspNetCore.Mvc;
using api.Models;
using api.Services;

namespace api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PaymentsController : ControllerBase
    {
        private readonly DatabaseService _databaseService;

        public PaymentsController(DatabaseService databaseService)
        {
            _databaseService = databaseService;
        }

        [HttpPost("process")]
        public async Task<ActionResult<Payment>> ProcessPayment([FromBody] ProcessPaymentRequest request)
        {
            try
            {
                var payment = new Payment
                {
                    BookingId = request.BookingId,
                    Amount = request.Amount,
                    PaymentMethod = request.PaymentMethod,
                    TransactionId = GenerateTransactionId(),
                    Status = PaymentStatus.Completed,
                    ProcessedAt = DateTime.Now
                };

                var createdPayment = await _databaseService.CreatePaymentAsync(payment);
                return Ok(createdPayment);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        [HttpPost("validate")]
        public async Task<ActionResult<object>> ValidateCard([FromBody] ValidateCardRequest request)
        {
            try
            {
                var validationResult = new CardValidationResult();

                // Basic field validation
                if (string.IsNullOrWhiteSpace(request.CardNumber))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Card number is required");
                    return Ok(validationResult);
                }

                if (string.IsNullOrWhiteSpace(request.CardHolderName))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Card holder name is required");
                    return Ok(validationResult);
                }

                if (string.IsNullOrWhiteSpace(request.ExpiryDate))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Expiry date is required");
                    return Ok(validationResult);
                }

                if (string.IsNullOrWhiteSpace(request.Cvv))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("CVV is required");
                    return Ok(validationResult);
                }

                // Card number validation
                if (!IsValidCardNumber(request.CardNumber))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Invalid card number format");
                }

                // Expiry date validation
                if (!IsValidExpiryDate(request.ExpiryDate))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Invalid or expired card");
                }

                // CVV validation
                if (!IsValidCvv(request.Cvv))
                {
                    validationResult.IsValid = false;
                    validationResult.Errors.Add("Invalid CVV");
                }

                // If all validations pass, simulate payment processor verification
                if (validationResult.IsValid)
                {
                    // Simulate payment processor API call
                    var processorResult = await SimulatePaymentProcessorValidation(request);
                    validationResult.IsValid = processorResult.IsValid;
                    validationResult.CardBrand = processorResult.CardBrand;
                    validationResult.MaskedCardNumber = processorResult.MaskedCardNumber;
                    
                    if (!processorResult.IsValid)
                    {
                        validationResult.Errors.Add(processorResult.ErrorMessage);
                    }
                }

                return Ok(validationResult);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "Internal server error: " + ex.Message);
            }
        }

        private string GenerateTransactionId()
        {
            return "TXN" + DateTime.Now.Ticks.ToString();
        }

        private bool IsValidCardNumber(string cardNumber)
        {
            var cleanNumber = cardNumber.Replace(" ", "").Replace("-", "");
            return cleanNumber.Length >= 13 && cleanNumber.Length <= 19 && IsValidLuhn(cleanNumber);
        }

        private bool IsValidExpiryDate(string expiryDate)
        {
            if (expiryDate.Length != 5 || expiryDate[2] != '/')
                return false;

            if (!int.TryParse(expiryDate.Substring(0, 2), out int month) ||
                !int.TryParse(expiryDate.Substring(3, 2), out int year))
                return false;

            if (month < 1 || month > 12)
                return false;

            var currentYear = DateTime.Now.Year % 100;
            var currentMonth = DateTime.Now.Month;

            if (year < currentYear || (year == currentYear && month < currentMonth))
                return false;

            return true;
        }

        private bool IsValidCvv(string cvv)
        {
            return cvv.Length >= 3 && cvv.Length <= 4 && cvv.All(char.IsDigit);
        }

        private bool IsValidLuhn(string cardNumber)
        {
            var sum = 0;
            var isEven = false;

            for (int i = cardNumber.Length - 1; i >= 0; i--)
            {
                var digit = int.Parse(cardNumber[i].ToString());

                if (isEven)
                {
                    digit *= 2;
                    if (digit > 9)
                        digit -= 9;
                }

                sum += digit;
                isEven = !isEven;
            }

            return sum % 10 == 0;
        }

        private async Task<PaymentProcessorResult> SimulatePaymentProcessorValidation(ValidateCardRequest request)
        {
            // Simulate API delay
            await Task.Delay(500);

            var result = new PaymentProcessorResult();
            result.CardBrand = GetCardBrand(request.CardNumber);
            result.MaskedCardNumber = "**** **** **** " + request.CardNumber.Substring(request.CardNumber.Length - 4);
            
            // Simulate different scenarios based on card number patterns
            var cardNumber = request.CardNumber.Replace(" ", "").Replace("-", "");
            
            // Simulate invalid cards (for testing)
            if (cardNumber.StartsWith("4000000000000002"))
            {
                result.IsValid = false;
                result.ErrorMessage = "Card declined by issuer";
            }
            else if (cardNumber.StartsWith("4000000000000069"))
            {
                result.IsValid = false;
                result.ErrorMessage = "Card expired";
            }
            else if (cardNumber.StartsWith("4000000000000119"))
            {
                result.IsValid = false;
                result.ErrorMessage = "Insufficient funds";
            }
            else if (cardNumber.StartsWith("4000000000000259"))
            {
                result.IsValid = false;
                result.ErrorMessage = "Card lost or stolen";
            }
            else
            {
                // Valid card
                result.IsValid = true;
            }

            return result;
        }

        private string GetCardBrand(string cardNumber)
        {
            var cleanNumber = cardNumber.Replace(" ", "").Replace("-", "");
            
            if (cleanNumber.StartsWith("4"))
                return "Visa";
            if (cleanNumber.StartsWith("5") || cleanNumber.StartsWith("2"))
                return "Mastercard";
            if (cleanNumber.StartsWith("3"))
                return "American Express";
            if (cleanNumber.StartsWith("6"))
                return "Discover";
            
            return "Unknown";
        }
    }

    public class ProcessPaymentRequest
    {
        public int BookingId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
    }

    public class ValidateCardRequest
    {
        public string CardNumber { get; set; } = string.Empty;
        public string CardHolderName { get; set; } = string.Empty;
        public string ExpiryDate { get; set; } = string.Empty;
        public string Cvv { get; set; } = string.Empty;
    }

    public class CardValidationResult
    {
        public bool IsValid { get; set; }
        public List<string> Errors { get; set; } = new List<string>();
        public string? CardBrand { get; set; }
        public string? MaskedCardNumber { get; set; }
    }

    public class PaymentProcessorResult
    {
        public bool IsValid { get; set; }
        public string? ErrorMessage { get; set; }
        public string? CardBrand { get; set; }
        public string? MaskedCardNumber { get; set; }
    }
}