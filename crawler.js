console.log("🔥 File crawler.js đang chạy...");

const { Builder, By, until } = require("selenium-webdriver");
const pool = require("./db");

async function crawlJobs() {
  console.log("🚀 Bắt đầu crawl...");   // log 1

  let driver = await new Builder().forBrowser("chrome").build();

  try {
    console.log("🌐 Mở trang web...");
    await driver.get("https://www.vietnamworks.com/it-software-jobs-vn");

    console.log("⏳ Đợi load danh sách job...");
    await driver.wait(until.elementsLocated(By.css(".job-item")), 10000);

    let jobs = await driver.findElements(By.css(".job-item"));
    console.log(`🔍 Tìm thấy ${jobs.length} job`);

    for (let job of jobs) {
      let title = await job.findElement(By.css(".job-title")).getText();
      let company = await job.findElement(By.css(".company-name")).getText();
      let location = await job.findElement(By.css(".location")).getText();

      await pool.query(
        "INSERT INTO jobs (title, company, location, salary, description) VALUES ($1, $2, $3, $4, $5)",
        [title, company, location, "N/A", "Crawl từ VietnamWorks"]
      );

      console.log(`✅ Saved: ${title} - ${company}`);
    }
  } catch (err) {
    console.error("❌ Crawl error:", err);
  } finally {
    console.log("🛑 Đóng browser");
    await driver.quit();
  }
}

crawlJobs();
