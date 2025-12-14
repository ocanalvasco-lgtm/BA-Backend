import { Client, GatewayIntentBits } from "discord.js";
import express from "express";
import fs from "fs-extra";

const app = express();
const PORT = process.env.PORT || 3000;
const TOKEN = process.env.DISCORD_TOKEN;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// API for website
app.get("/flights", async (req, res) => {
  const flights = await fs.readJson("flights.json");
  res.json(flights);
});

// Discord commands
client.on("messageCreate", async (message) => {
  if (!message.content.startsWith("!")) return;

  const args = message.content.split(" ");
  const cmd = args[0];

  if (cmd === "!addflight") {
    const flight = args[1];
    const route = args[2];

    if (!flight || !route) {
      message.reply("❌ Usage: !addflight VA101 LPPT-EGLL");
      return;
    }

    const flights = await fs.readJson("flights.json");
    flights.push({ flight, route });
    await fs.writeJson("flights.json", flights, { spaces: 2 });

    message.reply(`✅ Added ${flight} (${route})`);
  }

  if (cmd === "!removeflight") {
    const flight = args[1];

    let flights = await fs.readJson("flights.json");
    flights = flights.filter(f => f.flight !== flight);
    await fs.writeJson("flights.json", flights, { spaces: 2 });

    message.reply(`🗑 Removed ${flight}`);
  }
});

client.login(TOKEN);
app.listen(PORT, () => console.log("Backend running"));
