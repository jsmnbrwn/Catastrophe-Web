// Accounts and the leaderboard, backed by Supabase (see supabase/setup.sql).
// Every function resolves to { ok, message, ... } so screens can show the result.

const SUPABASE_URL = "https://zmdoglctykzkjmmcfgyu.supabase.co";
const SUPABASE_KEY = "sb_publishable_g49JLi7u80MditO8rFJdbQ_Go8uNiws";   // publishable key, safe to expose

// Supabase Auth needs an email, so usernames map to a placeholder address.
// Email confirmation is turned off, so nothing is ever sent to it.
const EMAIL_END = "@players.catastrophe.game";

const online = {
  db: null,
  profile: null,        // { id, username, best_score, skin, unlocked } when logged in

  // Restores the previous session if there is one.
  async connect() {
    if (!window.supabase) return { ok: false, message: "Offline" };
    try {
      this.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
      const { data } = await this.db.auth.getSession();
      if (data.session) await this.loadProfile(data.session.user.id);
      return { ok: true, message: "Connected" };
    } catch (error) {
      return { ok: false, message: niceError(error) };
    }
  },

  isLoggedIn() {
    return this.profile !== null;
  },

  checkDetails(username, password) {
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) return "Username: 3 to 16 letters, numbers or _";
    if (password.length < 6) return "Password: at least 6 characters";
    return null;
  },

  async signUp(username, password) {
    if (!this.db) return { ok: false, message: "Not connected" };
    const problem = this.checkDetails(username, password);
    if (problem) return { ok: false, message: problem };
    const { data: taken } = await this.db.from("profiles").select("id").ilike("username", username);
    if (taken && taken.length > 0) return { ok: false, message: "That username is taken" };
    const { data, error } = await this.db.auth.signUp({
      email: username.toLowerCase() + EMAIL_END,
      password: password,
      options: { data: { username: username } },
    });
    if (error) return { ok: false, message: niceError(error) };
    if (!data.session) return { ok: false, message: "Email confirmation must be turned off in Supabase" };
    await this.loadProfile(data.user.id);
    return { ok: true, message: "Welcome, " + username + "!" };
  },

  async logIn(username, password) {
    if (!this.db) return { ok: false, message: "Not connected" };
    const { data, error } = await this.db.auth.signInWithPassword({
      email: username.toLowerCase() + EMAIL_END,
      password: password,
    });
    if (error) return { ok: false, message: niceError(error) };
    await this.loadProfile(data.user.id);
    return { ok: true, message: "Welcome back, " + this.profile.username + "!" };
  },

  async logOut() {
    if (this.db) await this.db.auth.signOut();
    this.profile = null;
    return { ok: true, message: "Logged out" };
  },

  async loadProfile(id) {
    const { data, error } = await this.db.from("profiles").select("*").eq("id", id).single();
    this.profile = error ? null : data;
  },

  // Only saves if higher than the stored best
  async saveBestScore(score) {
    if (!this.isLoggedIn() || score <= this.profile.best_score) return { ok: false, message: "Not saved" };
    return this.update({ best_score: score });
  },

  async saveSkin(skin) {
    if (!this.isLoggedIn()) return { ok: false, message: "Not logged in" };
    return this.update({ skin: skin });
  },

  async saveUnlocked(howMany) {
    if (!this.isLoggedIn() || howMany <= this.profile.unlocked) return { ok: false, message: "Not saved" };
    return this.update({ unlocked: howMany });
  },

  async update(changes) {
    const { error } = await this.db.from("profiles").update(changes).eq("id", this.profile.id);
    if (error) return { ok: false, message: niceError(error) };
    Object.assign(this.profile, changes);
    return { ok: true, message: "Saved" };
  },

  // rows: [{ username, best_score }, ...] highest first
  async leaderboard(howMany = 10) {
    if (!this.db) return { ok: false, message: "Not connected", rows: [] };
    const { data, error } = await this.db.from("profiles")
      .select("username, best_score")
      .order("best_score", { ascending: false })
      .limit(howMany);
    if (error) return { ok: false, message: niceError(error), rows: [] };
    return { ok: true, message: "", rows: data };
  },
};

// Turns Supabase errors into short player-facing messages
function niceError(error) {
  const m = (error.message || "").toLowerCase();
  if (m.includes("invalid login")) return "Wrong username or password";
  if (m.includes("already registered")) return "That username is taken";
  if (m.includes("password")) return "Password: at least 6 characters";
  if (m.includes("fetch")) return "No internet connection";
  return error.message;
}
