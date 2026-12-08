
/*
=====================================================
          ARIYAN BOT - BLACK-HEX EDITION
=====================================================

 Developer       : ARIYAN SIAM
 Developer ID    : BLACK-HEX 2.0
 Project         : ARIYAN BOT
 Version         : 3.0.2
 Modified By     : ARIYAN SIAM

 Original Author : NTKhang
 Original Source : https://github.com/ntkhang03/Goat-Bot-V2

 Features:
 - Automatic Restart
 - Crash Detection
 - Duplicate Restart Protection
 - Exponential Restart Delay
 - Node.js Process Management
 - Render Deployment Support

=====================================================
*/

const { spawn } = require("child_process");
const log = require("./logger/log.js");

let restartCount = 0;
let lastRestartTime = Date.now();
let restartScheduled = false;

const BASE_DELAY = 3000;
const MAX_DELAY = 60000;
const RESET_TIME = 10 * 60 * 1000;

function getRestartDelay() {
    return Math.min(
        Math.round(BASE_DELAY * Math.pow(1.5, restartCount)),
        MAX_DELAY
    );
}

function scheduleRestart(delay, message) {
    if (restartScheduled) return;

    restartScheduled = true;

    log.info("INDEX", message);

    setTimeout(() => {
        restartScheduled = false;
        startProject();
    }, delay);
}

function startProject() {
    const now = Date.now();

    if (now - lastRestartTime > RESET_TIME) {
        restartCount = 0;
    }

    lastRestartTime = now;

    log.info("INDEX", "Starting ARIYAN SIAM X69X BOT...");

    const child = spawn(
        process.execPath,
        ["azadx69x.js"],
        {
            cwd: __dirname,
            stdio: "inherit",
            env: process.env
        }
    );

    let handled = false;

    child.on("error", (err) => {
        if (handled) return;
        handled = true;

        restartCount++;

        const delay = getRestartDelay();

        log.err(
            "INDEX",
            `Failed to start bot: ${err.message}`
        );

        scheduleRestart(
            delay,
            `Retrying in ${delay}ms (Attempt ${restartCount})`
        );
    });

    child.on("close", (code, signal) => {
        if (handled) return;
        handled = true;

        if (code === 2) {
            restartCount = 0;

            scheduleRestart(
                BASE_DELAY,
                "Bot requested restart. Restarting..."
            );

            return;
        }

        restartCount++;

        const delay = getRestartDelay();

        if (code === 0) {
            log.info(
                "INDEX",
                "Bot stopped normally. Restarting..."
            );
        } else {
            log.err(
                "INDEX",
                `Bot exited with code ${code}, signal ${signal}`
            );
        }

        scheduleRestart(
            delay,
            `Auto restart in ${delay}ms (Attempt ${restartCount})`
        );
    });
}

process.on("uncaughtException", (err) => {
    log.err("INDEX", `Uncaught Exception: ${err.stack || err}`);
});

process.on("unhandledRejection", (err) => {
    log.err("INDEX", `Unhandled Rejection: ${err.stack || err}`);
});

startProject();
              
