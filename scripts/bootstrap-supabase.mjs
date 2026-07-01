import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");

if (existsSync(envPath)) {
  const env = readFileSync(envPath, "utf8");
  for (const line of env.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    process.env[key] ??= value;
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID;

const adminEmail = process.env.ADMIN_EMAIL ?? "admin@verdebistro.com";
const adminPassword = process.env.ADMIN_PASSWORD;
const employeeEmail = process.env.EMPLOYEE_EMAIL ?? "empleado@verdebistro.com";
const employeePassword = process.env.EMPLOYEE_PASSWORD;

if (!supabaseUrl || !serviceRoleKey || !restaurantId || !adminPassword || !employeePassword) {
  throw new Error("Missing Supabase bootstrap environment variables");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function ensureUser({ email, password, role, fullName }) {
  const { data: listed, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;

  const existing = listed.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
  const user =
    existing ??
    (
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { role, full_name: fullName, restaurant_id: restaurantId },
      })
    ).data.user;

  if (!user) throw new Error(`Could not create ${email}`);

  if (existing) {
    const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: { role, full_name: fullName, restaurant_id: restaurantId },
    });
    if (updateError) throw updateError;
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    restaurant_id: restaurantId,
    role,
    full_name: fullName,
    phone: null,
    points: 0,
    current_streak: 0,
  });

  if (profileError) throw profileError;

  console.log(`${role}: ${email}`);
}

await ensureUser({
  email: adminEmail,
  password: adminPassword,
  role: "admin",
  fullName: "Admin Verde Bistro",
});

await ensureUser({
  email: employeeEmail,
  password: employeePassword,
  role: "employee",
  fullName: "Empleado Verde Bistro",
});

console.log("Supabase bootstrap complete");
