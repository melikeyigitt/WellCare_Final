export function remoteWins(local, remote) {
  if (!local) return true;
  if (!remote) return false;
  const l = local.updated_at ? Date.parse(local.updated_at) : 0;
  const r = remote.updated_at ? Date.parse(remote.updated_at) : 0;
  return r >= l;
}
