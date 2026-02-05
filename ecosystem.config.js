module.exports = {
    apps: [
        {
            name: "my-app",
            script: "./app.js",
            instances: 0,
            exec_mode: "cluster",
            merge_logs: true,
            autorestart: true,
            watch: false,

            env_production: {
                NODE_ENV: "production",
                PORT: 80,
            },
        },
    ],
};