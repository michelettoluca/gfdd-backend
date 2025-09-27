import express from "express";
import puppeteer from "puppeteer";
import cors from "cors";

const app = express();

app.use(cors({origin: 'http://localhost:5173'}))

app.get("/api/deck-image", async (req, res) => {
    const url = req.query.url
    if (!url || typeof url !== "string") {
        res.status(400).send("Missing url");
        return;
    }

    const screenshot = await getDeckImage(url)


    res.set("Content-Type", "image/png");
    res.send(screenshot);
});

app.listen(3001, () => console.log("Backend running on http://localhost:3001"));


export async function getDeckImage(url: string) {
    const browser = await puppeteer.launch({
        headless: true
    });
    const page = await browser.newPage();
    await page.goto(url, {waitUntil: 'networkidle2'});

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
    })


    const banner = await page.$('.fc-cta-consent'); // replace with the actual class
    if (banner) {
        await banner.click();
    }

    const element = await page.$(".deck-visual-playmat");
    if (!element) {
        throw new Error("Could not find element");
    }

    const screenshot = await element.screenshot({type: 'png', omitBackground: true});
    await browser.close();

    return Buffer.from(screenshot)
}