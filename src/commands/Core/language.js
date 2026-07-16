import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } from 'discord.js';
import { setConfigValue } from '../../services/config/guildConfig.js';
import { successEmbed, infoEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';
import { t } from '../../utils/i18n.js';
import { logger } from '../../utils/logger.js';

const LANGUAGE_LABELS = {
    en: 'English',
    ar: 'العربي',
};

export default {
    category: 'Core',
    data: new SlashCommandBuilder()
        .setName('language')
        .setDescription('تغيير لغة البوت لهذا السيرفر (عربي أو إنجليزي)')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption((option) =>
            option
                .setName('choice')
                .setDescription('The language to switch to')
                .setRequired(true)
                .addChoices(
                    { name: 'English', value: 'en' },
                    { name: 'العربي (Arabic)', value: 'ar' },
                ),
        ),

    async execute(interaction, guildConfig, client) {
        const deferSuccess = await InteractionHelper.safeDefer(interaction, { flags: MessageFlags.Ephemeral });
        if (!deferSuccess) return;

        try {
            const choice = interaction.options.getString('choice', true);
            const currentLang = guildConfig?.language || 'en';

            await setConfigValue(client, interaction.guild.id, 'language', choice);
            interaction.lang = choice;

            const embed = successEmbed(
                t(choice, 'common.success'),
                t(choice, 'language.changed', { language: LANGUAGE_LABELS[choice] }),
            );

            await InteractionHelper.safeEditReply(interaction, { embeds: [embed] });

            logger.info(`Guild language changed`, {
                guildId: interaction.guild.id,
                from: currentLang,
                to: choice,
            });
        } catch (error) {
            logger.error('Language command error:', error);
            await InteractionHelper.safeEditReply(interaction, {
                embeds: [infoEmbed('Error', 'Could not update the server language. Please try again.')],
            }).catch(() => {});
        }
    },
};
