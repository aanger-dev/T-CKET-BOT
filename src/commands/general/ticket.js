import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  PermissionFlagsBits
} from 'discord.js';

export default {
  name: "ticket",
  description: "Destek talebi paneli gönderir",
  permissions: [PermissionFlagsBits.Administrator],

  async execute(message, args) {
    const embed = new EmbedBuilder()
      .setTitle("🎫 DESTEK TALEBİ OLUŞTUR")
      .setColor(0x1508d1) // ✅ Sayısal hex kullanımı
      .setDescription(
        "**👋 Destek Kanalına Hoşgeldiniz**\n\nBu kanal üzerinden destek talebi açarak bizden her konuda yardım alabilirsiniz.\nDestek talebi oluşturmak için aşağıdaki butona tıklayabilirsin!\n\n**NOT:** Gereksiz destek talebi açmak ceza almanıza neden olabilir."
      )
      .setFooter({ text: "Developed by Wolftr" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('botdestek') // Bu ID, interaction tarafında eşleşmeli
        .setLabel('Destek Talebi Aç')
        .setEmoji('🎫')
        .setStyle(ButtonStyle.Secondary)
    );

    await message.channel.send({ embeds: [embed], components: [row] });
  }
};
