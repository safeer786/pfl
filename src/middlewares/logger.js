/**
 * Robust logging middleware with human-readable timestamps
 * Only logs GET requests when there's an error
 * Full logging for other HTTP methods
 */

import { format } from 'date-fns';

const getTimestamp = () => {
  const now = new Date();
  return now.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

const sanitizeData = (data) => {
  const sensitiveFields = [
    'password',
    'token',
    'authorization',
    'cookie',
    'apiKey',
    'secret',
  ];
  const sanitized = { ...data };

  Object.keys(sanitized).forEach((key) => {
    if (sensitiveFields.includes(key.toLowerCase())) {
      sanitized[key] = '[REDACTED]';
    }
  });

  return sanitized;
};

const formatLogMessage = (type, message, data = {}) => {
  const timestamp = getTimestamp();
  const requestId = data.requestId || 'N/A';
  return `[${timestamp}] [${requestId}] ${type}: ${message}`;
};

// List of paths that should never be logged
const excludePaths = ['/favicon.ico', '/robots.txt'];

const shouldExcludeLogging = (path) => {
  return excludePaths.some((exPath) => path.startsWith(exPath));
};

const parseFormData = (req) => {
  if (!req.is('multipart/form-data')) {
    return null;
  }

  const formData = {};
  if (req.files) {
    Object.keys(req.files).forEach((key) => {
      const file = req.files[key];
      formData[key] = {
        filename: file.name,
        mimetype: file.mimetype,
        size: file.size,
        path: file.path,
      };
    });
  }

  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (!formData[key]) {
        // Don't override file data
        formData[key] = req.body[key];
      }
    });
  }

  return formData;
};

const logger = (req, res, next) => {
  const timestamp = format(new Date(), 'yyyy-MM-dd HH:mm:ss');
  const method = req.method;
  const url = req.url;
  const ip = req.ip || req.connection.remoteAddress;

  console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);

  // Log request body for POST, PUT, PATCH requests
  if (['POST', 'PUT', 'PATCH'].includes(method) && req.body) {
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
  }

  // Skip logging for excluded paths
  if (shouldExcludeLogging(req.path)) {
    return next();
  }

  // Generate unique request ID
  const requestId =
    req.headers['x-request-id'] || Math.random().toString(36).substring(7);
  req.requestId = requestId;

  // Store start time for response time calculation
  const startTime = Date.now();

  // For GET requests, only set up error logging
  if (req.method === 'GET') {
    // Override response methods to log only errors
    const originalSend = res.send;
    res.send = function (body) {
      // Only log if there's an error (status code >= 400)
      if (res.statusCode >= 400) {
        console.log('\n' + '='.repeat(80));
        console.log(
          formatLogMessage('REQUEST', `${req.method} ${req.url}`, { requestId })
        );

        // Log headers (sanitized)
        const sanitizedHeaders = sanitizeData(req.headers);
        console.log(
          formatLogMessage(
            'HEADERS',
            JSON.stringify(sanitizedHeaders, null, 2),
            { requestId }
          )
        );

        // Log query parameters if they exist
        if (Object.keys(req.query).length > 0) {
          const sanitizedQuery = sanitizeData(req.query);
          console.log(
            formatLogMessage('QUERY', JSON.stringify(sanitizedQuery, null, 2), {
              requestId,
            })
          );
        }

        const responseTime = Date.now() - startTime;
        console.error(
          formatLogMessage(
            'ERROR',
            `Request failed with status ${res.statusCode} | Time: ${responseTime}ms`,
            { requestId }
          )
        );
        console.log('='.repeat(80) + '\n');
      }
      return originalSend.call(this, body);
    };
    return next();
  }

  // For non-GET requests, log everything
  console.log('\n' + '='.repeat(80));
  console.log(
    formatLogMessage('REQUEST', `${req.method} ${req.url}`, { requestId })
  );

  // Log headers (sanitized)
  const sanitizedHeaders = sanitizeData(req.headers);
  console.log(
    formatLogMessage('HEADERS', JSON.stringify(sanitizedHeaders, null, 2), {
      requestId,
    })
  );

  // Check for FormData
  const formData = parseFormData(req);
  if (formData) {
    console.log(
      formatLogMessage(
        'FORM-DATA',
        JSON.stringify(sanitizeData(formData), null, 2),
        {
          requestId,
        }
      )
    );
  } else if (Object.keys(req.body).length > 0) {
    // Log regular body (sanitized)
    const sanitizedBody = sanitizeData(req.body);
    console.log(
      formatLogMessage('BODY', JSON.stringify(sanitizedBody, null, 2), {
        requestId,
      })
    );
  }

  // Log query parameters
  if (Object.keys(req.query).length > 0) {
    const sanitizedQuery = sanitizeData(req.query);
    console.log(
      formatLogMessage('QUERY', JSON.stringify(sanitizedQuery, null, 2), {
        requestId,
      })
    );
  }

  // Override response methods to log response
  const originalSend = res.send;
  res.send = function (body) {
    const responseTime = Date.now() - startTime;
    const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m'; // Red for errors, Green for success
    const resetColor = '\x1b[0m';

    console.log(
      formatLogMessage(
        'RESPONSE',
        `${statusColor}Status: ${res.statusCode}${resetColor} | Time: ${responseTime}ms`,
        { requestId }
      )
    );
    console.log('='.repeat(80) + '\n');

    return originalSend.call(this, body);
  };

  next();
};

export default logger;
