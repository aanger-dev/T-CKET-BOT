import {
  EmbedBuilder,
  ChannelType,
  PermissionsBitField,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} from "discord.js";

const warnMap = new Map();
const jailMap = new Map(); // Jail öncesi roller için
const jailRoleId = "1409676267304779856"; // Jail rol ID
const ticketCategoryId = "1408537056120013042"; // Ticket kategori ID
const modRoleId = "1408536907750703250"; // Yetkili rol ID

export default (client) => {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isButton()) return;

    const member = interaction.member;
    const guild = interaction.guild;

    // --- Destek türleri ---
    const supportTypes = {
      botdestek: { name: "Destek Talebi", color: 0x0099FF } // ✅ Sayısal hex
    };

    // --- Ticket Oluşturma ---
    if (Object.keys(supportTypes).includes(interaction.customId)) {
      const type = supportTypes[interaction.customId];
      const channelName = `ticket-${interaction.customId}-${member.user.username.toLowerCase()}`;

      const existingChannel = guild.channels.cache.find(
        c => c.parentId === ticketCategoryId && c.name === channelName
      );

      if (existingChannel) {
        return interaction.reply({
          content: "❌ Zaten açık bir ticket kanalınız var.",
          ephemeral: true
        });
      }

      await interaction.deferReply({ ephemeral: true });

      try {
        const ticketChannel = await guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: ticketCategoryId,
          permissionOverwrites: [
            {
              id: guild.roles.everyone.id,
              deny: [PermissionsBitField.Flags.ViewChannel]
            },
            {
              id: member.user.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ReadMessageHistory
              ]
            },
            {
              id: modRoleId,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ReadMessageHistory
              ]
            },
            {
              id: guild.members.me.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ManageChannels
              ]
            }
          ],
          topic: `Ticket sahibi: ${member.user.tag}`
        });

        const embed = new EmbedBuilder()
          .setTitle(`🎫 ${type.name}`)
          .setDescription(`${member}, ticket kanalınız açıldı! Yetkililer en kısa sürede size yardımcı olacak.`)
          .setColor(type.color)
          .setTimestamp();

        const closeButton = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setCustomId("ticket-close")
            .setLabel("Ticket Kapat")
            .setStyle(ButtonStyle.Danger)
        );

        await ticketChannel.send({
          content: `${member}`,
          embeds: [embed],
          components: [closeButton]
        });

        await interaction.editReply({
          content: `✅ Ticket kanalı oluşturuldu: <#${ticketChannel.id}>`,
          ephemeral: true
        });

      } catch (error) {
        console.error("Ticket oluşturma hatası:", error);
        return interaction.editReply({
          content: "❌ Ticket oluşturulurken hata oluştu.",
          ephemeral: true
        });
      }

      return;
    }

    // --- Ticket Kapatma ---
    if (interaction.customId === "ticket-close") {
      if (!interaction.channel || !interaction.channel.name?.startsWith("ticket-")) {
        return interaction.reply({
          content: "❌ Bu buton sadece ticket kanallarında çalışır.",
          ephemeral: true
        });
      }

      await interaction.reply({ content: "Ticket kapatılıyor...", ephemeral: true });
      setTimeout(() => interaction.channel.delete().catch(() => {}), 3000);
      return;
    }
  });
};
