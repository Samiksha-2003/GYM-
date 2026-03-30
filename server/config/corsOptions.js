// const allowedOrigins = [
//     'http://localhost:5173', // Vite (React) Default Port
//     'http://localhost:5174', // Vite fallback port (used when 5173 is occupied)
//     'http://localhost:3000', // CRA Default Port
//     // Add your production domain here later, e.g., 'https://mygym.com'
// ];

// const corsOptions = {
//     origin: (origin, callback) => {
//         // Allow requests with no origin (like mobile apps or curl requests)
//         if (!origin || allowedOrigins.indexOf(origin) !== -1) {
//             callback(null, true);
//         } else {
//             callback(new Error('Not allowed by CORS'));
//         }
//     },
//     credentials: true, // Allow cookies/headers to be sent
//     optionsSuccessStatus: 200
// };
// module.exports = corsOptions;
const corsOptions = {
    origin: (origin, callback) => {
        // ALLOW EVERYTHING for development
        // This accepts requests from localhost, 127.0.0.1, mobile phones, etc.
        return callback(null, true);
    },
    credentials: true, 
    optionsSuccessStatus: 200
};

module.exports = corsOptions;