import requests
import psycopg2
from datetime import datetime

# Cấu hình DB
DB_HOST = "localhost"
DB_NAME = "job_portal"
DB_USER = "postgres"
DB_PASSWORD = "your_password"  # ⚠️ đổi thành mật khẩu postgres của cậu

def crawl_jobs():
    print("🔎 Bắt đầu crawl dữ liệu việc làm...")

    try:
        # Crawl API giả định (remoteok.io trả JSON)
        url = "https://remoteok.io/api"
        response = requests.get(url, headers={"User-Agent": "Mozilla/5.0"})
        data = response.json()

        # Kết nối PostgreSQL
        conn = psycopg2.connect(
            host=DB_HOST, dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD
        )
        cur = conn.cursor()

        # Lặp qua các job và insert vào DB
        count = 0
        for job in data[1:6]:  # lấy 5 job đầu tiên
            title = job.get("position", "N/A")
            company = job.get("company", "N/A")
            location = job.get("location", "Remote")
            salary = job.get("salary", "Negotiable")

            cur.execute(
                """
                INSERT INTO jobs (title, company, location, salary)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT DO NOTHING
                """,
                (title, company, location, salary),
            )
            count += 1

        conn.commit()
        cur.close()
        conn.close()
        print(f"✅ Crawl xong, thêm {count} job vào database!")

    except Exception as e:
        print("❌ Lỗi khi crawl:", e)

if __name__ == "__main__":
    crawl_jobs()
