import { connect, createServer, type AddressInfo } from "node:net";

// sits between the store and postgres and counts the queries sent before the one in front of them is answered.
// more than one at a time hangs on the supabase pooler, a normal postgres doesnt mind so nothing else notices
export async function watchWire(host: string, port: number) {
  const seen = { most: 0 };
  const server = createServer((client) => {
    const database = connect(port, host);
    let open = 0;
    const sent = messages((type) => {
      if (type === "S" || type === "Q") seen.most = Math.max(seen.most, ++open);
    }, true);
    const answered = messages((type) => {
      if (type === "Z" && open > 0) open--;
    }, false);
    client.on("data", (data) => (sent(data), database.write(data)));
    database.on("data", (data) => (answered(data), client.write(data)));
    client.on("close", () => database.destroy()).on("error", () => {});
    database.on("close", () => client.destroy()).on("error", () => {});
  });
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return { seen, port: (server.address() as AddressInfo).port, stop: () => server.close() };
}

// postgres messages are a letter, the length in 4 bytes and the rest. only the very first one has no letter
function messages(found: (type: string) => void, first: boolean) {
  let left = Buffer.alloc(0);
  return (data: Buffer) => {
    left = Buffer.concat([left, data]);
    for (;;) {
      const letter = first ? 0 : 1;
      if (left.length < letter + 4) return;
      const end = letter + left.readUInt32BE(letter);
      if (left.length < end) return;
      if (!first) found(String.fromCharCode(left[0]));
      first = false;
      left = left.subarray(end);
    }
  };
}
