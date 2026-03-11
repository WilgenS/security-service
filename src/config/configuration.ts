export const configLoader = () => {
    return {
        //   port: process.env.PORT || 3000,
        jwtConfig: {
            global: true,
            secret: process.env.JWT_SECRET_KEY,
            time: process.env.JWT_EXPIRATION_TIME,
        },
    };
};