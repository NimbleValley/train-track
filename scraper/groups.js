import { connect } from "puppeteer-real-browser";
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

import fs from 'fs';

var allTexts = [];

async function scrapePage(page) {
    try {
        const newTexts = [];

        const elements = await page.$$('div:not(:has(*))::-p-text(":"), p:not(:has(*))::-p-text(":"), strong:not(:has(*))::-p-text(":")');

        // Example: Map over them to get their text content or do an action
        for (const element of elements) {
            const text = await page.evaluate(el => el.textContent, element);

            if (!allTexts.includes(text.trim())) {
                allTexts.push(text.trim());
                newTexts.push(text.trim());
            }
        }

        if (newTexts.length > 0) {
            console.log('New texts found:', newTexts);
        }
    } catch (err) {
        if (String(err).includes("detached Frame")) {
            console.log("Frame changed; retrying...");
        } else {
            console.error("Scrape error:", err);
        }
    }
}

async function run() {

    const { page, browser } = await connect({
        headless: false,

        args: [],

        customConfig: {},

        turnstile: true,

        connectOption: {},

        disableXvfb: false,
        ignoreAllFlags: false,
        // proxy:{
        //     host:'<proxy-host>',
        //     port:'<proxy-port>',
        //     username:'<proxy-username>',
        //     password:'<proxy-password>'
        // }


    });

    await page.goto("https://www.facebook.com/groups/952647504801606");

    const rl = readline.createInterface({ input, output });

    await rl.question('Please sign in. Press [Enter] to continue...');

    let running = true;
    const scrapeLoop = async () => {
        while (running) {
            await scrapePage(page);
            await new Promise(resolve => setTimeout(resolve, 2000));
        }
    };

    const loopPromise = scrapeLoop();

    await rl.question('Now scroll through feed. Hit enter to stop scraping and save log.');

    running = false;
    await loopPromise;

    rl.close();

    await page.close();
    await browser.close();

    console.log('Scraping finished. Saving log to file...');

    try {
        const name = './logs/' + Date.now() + '.json';
        fs.writeFileSync(name, JSON.stringify(allTexts, null, 2));
        console.log(`Log saved to ${name}`);
    } catch (err) {
        console.error('Error saving log:', err);
    }
}

run().catch(console.error).then(async () => {
});