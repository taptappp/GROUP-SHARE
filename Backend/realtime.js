function createRealtimeHub() {
  const groupClients = new Map();

  function addClient(groupId, client) {
    const key = Number(groupId);
    if (!groupClients.has(key)) groupClients.set(key, new Set());
    groupClients.get(key).add(client);
  }

  function removeClient(groupId, client) {
    const key = Number(groupId);
    const clients = groupClients.get(key);
    if (!clients) return;
    clients.delete(client);
    if (!clients.size) groupClients.delete(key);
  }

  function emitToGroup(groupId, event, payload = {}) {
    const key = Number(groupId);
    const clients = groupClients.get(key);
    if (!clients || !clients.size) return;

    // Realtime chỉ gửi event nhỏ để client tự reload dữ liệu cần thiết.
    const safePayload = {
      nhom_id: payload.nhom_id || key,
      loai: payload.loai || event,
      bai_id: payload.bai_id,
      binh_luan_id: payload.binh_luan_id,
    };
    const message = `event: ${event}\ndata: ${JSON.stringify(safePayload)}\n\n`;

    for (const client of [...clients]) {
      try {
        client.write(message);
      } catch (err) {
        removeClient(key, client);
      }
    }
  }

  function countClients(groupId = null) {
    if (groupId != null) return groupClients.get(Number(groupId))?.size || 0;
    let total = 0;
    for (const clients of groupClients.values()) total += clients.size;
    return total;
  }

  return { addClient, removeClient, emitToGroup, countClients };
}

module.exports = { createRealtimeHub };
