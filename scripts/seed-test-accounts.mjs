import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

function loadEnv(file) {
  const p = path.resolve(process.cwd(), file);
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([^=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
  }
}

loadEnv(".env.local");
loadEnv(".env.test");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.TEST_PASSWORD || "QaisTest123!";

if (!url || !serviceKey) {
  console.error("Missing Supabase URL or Service Role Key");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ACCOUNTS = [
  {
    email: process.env.TEST_READER1_EMAIL || "reader1@qais.test",
    username: "test-reader-1",
    full_name: "قاری اول (ٹیسٹ)",
    full_name_en: "Test Reader 1",
    role: "reader",
  },
  {
    email: process.env.TEST_READER2_EMAIL || "reader2@qais.test",
    username: "test-reader-2",
    full_name: "قاری دوم (ٹیسٹ)",
    full_name_en: "Test Reader 2",
    role: "reader",
  },
  {
    email: process.env.TEST_POET1_EMAIL || "poet1@qais.test",
    username: "test-poet-1",
    full_name: "شاعر اول (ٹیسٹ)",
    full_name_en: "Test Poet 1",
    role: "poet",
  },
  {
    email: process.env.TEST_POET2_EMAIL || "poet2@qais.test",
    username: "test-poet-2",
    full_name: "شاعر دوم (ٹیسٹ)",
    full_name_en: "Test Poet 2",
    role: "poet",
  },
  {
    email: process.env.TEST_ADMIN_EMAIL || "admin@qais.test",
    username: "test-admin",
    full_name: "منتظم (ٹیسٹ)",
    full_name_en: "Test Admin",
    role: "admin",
  },
];

async function run() {
  const { data: list } = await supabase.auth.admin.listUsers({ perPage: 200 });
  for (const acc of ACCOUNTS) {
    let user = list?.users?.find((u) => u.email === acc.email);
    if (!user) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: acc.email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: acc.full_name,
          role: acc.role === "admin" ? "poet" : acc.role,
        },
      });
      if (error) throw error;
      user = data.user;
    }

    const { error: upErr } = await supabase
      .from("profiles")
      .update({
        username: acc.username,
        full_name: acc.full_name,
        full_name_en: acc.full_name_en,
        role: acc.role,
        city: "لاہور، پاکستان",
      })
      .eq("id", user.id);

    if (upErr) throw upErr;
    console.log(`Ready: ${acc.email} (${acc.role})`);
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
