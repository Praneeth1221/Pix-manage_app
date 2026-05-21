# Pixhub Quotation / Invoice / Agreement System

## Files
- index.html
- style.css
- app.js
- supabase-schema.sql
- logo.png (add your own Pixhub logo image with this exact file name)

## Supabase setup
1. Create a Supabase project.
2. Go to SQL Editor and run `supabase-schema.sql`.
3. Go to Project Settings → API.
4. Copy Project URL and anon public key.
5. Open `app.js` and paste them into:
   - SUPABASE_URL
   - SUPABASE_ANON_KEY
6. Open `index.html` using Live Server or upload the folder to your hosting.

Do not paste the service_role/secret key into browser JavaScript. Use only the anon public key.


Update notes:
- Renewal table now shows Yearly Renewal Price.
- Invoice preview hides Pending Balance when paid in full and shows Fully Paid.
- Pending Payments page calculates pending balance using saved invoice payments.
