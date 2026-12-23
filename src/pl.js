// 歌单：TA 用自己的小号建歌单、加歌、删歌（op 是 Client.request 的包装）
export async function myLists(op, uid) {
  const r = await op("playlists", { uid: String(uid), limit: 50, offset: 0, includeVideo: true });
  return (r.playlist || []).filter((p) => String((p.creator || {}).userId) === String(uid)).map((p) => ({ id: String(p.id), name: p.name, n: p.trackCount }));
}
export async function findList(op, uid, name, make) {
  name = String(name || "我们的歌单").trim().slice(0, 40) || "我们的歌单";
  const L = await myLists(op, uid);
  let p = L.find((x) => x.name === name) || L.find((x) => x.name.includes(name) || name.includes(x.name));
  if (!p && make) { const r = await op("playlistCreate", { name, privacy: "0", type: "NORMAL" }); p = { id: String(r.playlist.id), name, n: 0 }; }
  return p || null;
}
export async function songsOf(op, pid) {
  const d = (await op("playlist", { id: String(pid), n: 1000, s: 0 })).playlist || {};
  return (d.tracks || []).map((t) => ({ id: String(t.id), name: t.name + " - " + ((t.ar || [])[0] || {}).name }));
}
export const addTo = (op, pid, id) => op("playlistTracks", { op: "add", pid: String(pid), trackIds: JSON.stringify([String(id)]), imme: "true" });
export const delFrom = (op, pid, id) => op("playlistTracks", { op: "del", pid: String(pid), trackIds: JSON.stringify([String(id)]), imme: "true" });
