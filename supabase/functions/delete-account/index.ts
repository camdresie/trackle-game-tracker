import { createClient } from "npm:@supabase/supabase-js@2";

// Permanently deletes the calling user's account and data. Deleting an auth
// user requires the service role key, which must never ship to the client, so
// the app calls this function with the user's own access token instead.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) {
    return json({ error: "Not authenticated" }, 401);
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  // The account to delete always comes from the verified token, never from
  // the request body, so a caller can only ever delete themselves.
  const { data: { user }, error: userError } = await admin.auth.getUser(token);
  if (userError || !user) {
    return json({ error: "Not authenticated" }, 401);
  }

  try {
    // These rows don't cascade from auth.users (scores would block the delete;
    // the other two would be left orphaned), so remove them first.
    const cleanup = [
      admin.from("scores").delete().eq("user_id", user.id),
      admin.from("friend_group_members").delete().eq("friend_id", user.id),
      admin.from("group_messages").delete().eq("user_id", user.id),
    ];
    for (const { error } of await Promise.all(cleanup)) {
      if (error) throw error;
    }

    // Avatars are stored at the bucket root as "<user id>-<random>.<ext>"
    const { data: avatars } = await admin.storage
      .from("avatars")
      .list("", { search: user.id });
    const ownAvatars = (avatars ?? [])
      .filter((file) => file.name.startsWith(`${user.id}-`))
      .map((file) => file.name);
    if (ownAvatars.length > 0) {
      await admin.storage.from("avatars").remove(ownAvatars);
    }

    // Profiles, connections, game stats and owned groups cascade from here
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) throw deleteError;

    return json({ success: true });
  } catch (error) {
    console.error("Error deleting account:", error);
    return json({ error: "Failed to delete account" }, 500);
  }
});
