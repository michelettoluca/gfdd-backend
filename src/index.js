"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeckImage = getDeckImage;
const express_1 = __importDefault(require("express"));
const puppeteer_1 = __importDefault(require("puppeteer"));
const app = (0, express_1.default)();
app.get("/screenshot", async (req, res) => {
    const url = req.params.url;
    if (!url) {
        res.status(400).send("Missing url");
        return;
    }
    const screenshot = await getDeckImage(url);
    res.json({ image: screenshot });
});
app.listen(3001, () => console.log("Backend running on http://localhost:3001"));
class Browser {
    constructor() {
    }
    static async getInstance() {
        if (!Browser.instance) {
            Browser.instance = await puppeteer_1.default.launch({
                headless: true
            });
        }
        return Browser.instance;
    }
}
async function getDeckImage(url) {
    const browser = await Browser.getInstance();
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.waitForSelector('.fc-cta-consent');
    await page.addStyleTag({
        content: `
        * { background-color: transparent !important; }
        * { background-image: none !important; }
        .deck-visual-graphic-area { background-image: none !important; }
        .deck-visual-header-divider { display: none; }
        .deck-visual-footer-breakdowns { display: none; }
        .deck-visual-footer-copyright { display: none; }
        .deck-visual-header-divider { display: none; }
        .deck-visual-sideboard-label { display: none; }
        `
    });
    const banner = await page.$('.fc-cta-consent'); // replace with the actual class
    if (banner) {
        await banner.click();
    }
    const element = await page.$(".deck-visual-playmat");
    if (!element) {
        throw new Error("Could not find element");
    }
    const screenshot = await element.screenshot({ type: 'png', omitBackground: true });
    await browser.close();
    return Buffer.from(screenshot);
}
