// Global error handling middleware
export const globalErrorHandler = (err, req, res, next) => {
    console.error('Global Error:', err);
    
    // Default error response
    let errorResponse = {
        success: false,
        message: "Internal server error",
        redirectTo: "/generate-login-otp",
        action: "SERVER_ERROR"
    };

    // Handle specific error types
    if (err.name === 'JsonWebTokenError') {
        errorResponse = {
            success: false,
            message: "Invalid token. Please login again.",
            redirectTo: "/generate-login-otp",
            action: "TOKEN_INVALID"
        };
    } else if (err.name === 'TokenExpiredError') {
        errorResponse = {
            success: false,
            message: "Token expired. Please login again.",
            redirectTo: "/generate-login-otp", 
            action: "TOKEN_EXPIRED"
        };
    } else if (err.name === 'ValidationError') {
        errorResponse = {
            success: false,
            message: "Validation error: " + err.message,
            redirectTo: "/generate-login-otp",
            action: "VALIDATION_ERROR"
        };
    }

    res.status(err.statusCode || 500).json(errorResponse);
};

// 404 handler for routes not found
export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: `API endpoint ${req.method} ${req.originalUrl} not found`,
        redirectTo: "/generate-login-otp",
        action: "ENDPOINT_NOT_FOUND",
        suggestion: "Please check the API documentation or login to access protected routes"
    });
};