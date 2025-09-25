import { Client, GatewayIntentBits, Events, REST, Routes, ApplicationCommandOptionType, ActionRowBuilder, ButtonBuilder, EmbedBuilder, Guild, MessageFlags, ModalBuilder, TextInputBuilder, TextInputStyle, InteractionType, ButtonStyle } from "discord.js";
import dotenv from 'dotenv'
dotenv.config()


import cron from 'node-cron'


import OpenAI from "openai";

const openai = new OpenAI({
	apiKey: process.env.OPENAI_API_KEY,
});

//IMPORTAR EMBEDS
import { UpdateChannelMembers } from "./functions/membersChannel.js";
import { getSupabaseTotal, UpdateSupabaseTotal } from "./functions/getSupabase.js";
import { createClient } from "@supabase/supabase-js";
import { addWinToAirtable } from "./functions/addWinToAirtable.js";


// CONFIGURACION DE VARIABLES DE ENTORNO 
const CLIENT_ID = process.env.CLIENT_ID;


// CONFIGURACION DE LIBRERIAS Y CLASES
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.MessageContent, GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildVoiceStates] })
const rest = new REST({ version: '10' }).setToken(process.env.TOKEN_DISCORD_BOT)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY, {
	db: {
		schema: "public",
	},
	auth: {
		persistSession: true,
	},
})

async function UpdateChannelWins() {
	let NewTotal = null;
	let newName = null;
	const response = await getSupabaseTotal(supabase)

	response?.map(({ total }) => NewTotal = total)

	const NumberWithPoint = NewTotal?.toLocaleString('es-AR')

	switch (NumberWithPoint?.length) {
		case 3:
			newName = `💰┊Total Wins: $${NumberWithPoint}`
			break;
		case 5:
			newName = `💰┊Total Wins: $${NumberWithPoint?.slice(0, 3)}K`
			break;
		case 6:
			newName = `💰┊Total Wins: $${NumberWithPoint?.slice(0, 4)}K`
	}

	const channelWins = client.channels.cache.get('1340833115332939817')

	if (!channelWins) {
		console.log('No existe canal de wins')
		return;
	}

	channelWins.setName(newName)
}

setInterval(UpdateChannelWins, 43200000)



// EL FUNCTION "MAIN" LO QUE HACE ES ARMAR LOS COMANDOS, Y VERIFICAR QUE TODO FUNCIONE CORRECTAMENTE
async function main() {

	const commands = [
		{
			name: 'consulta',
			description: 'Responde tu duda indicando una consulta.',
			options: [
				{
					name: 'query',
					description: 'Escribe tu consulta a realizar.',
					type: ApplicationCommandOptionType.String,
					required: true
				}
			]
		},
		{
			name: 'win',
			description: 'Comparte tu nueva WIN con toda la comunidad',
			options: [
				{
					name: 'total',
					description: 'Escribe el monto total de la win.',
					type: ApplicationCommandOptionType.Number,
					required: true
				},
				{
					name: 'mensaje',
					description: 'Escribe un mensaje para compartir.',
					type: ApplicationCommandOptionType.String,
					required: true
				},
				{
					name: 'instagram',
					description: 'Escribe tu @ de Instagram.',
					type: ApplicationCommandOptionType.String,
					required: true
				}
			]
		},
		{
			name: 'newmember',
			description: 'Agrega a un nuevo miembro',
			options: [
				{
					name: 'name',
					description: 'Escribe el nombre de la persona.',
					type: ApplicationCommandOptionType.String,
					required: true
				},
				{
					name: 'email',
					description: 'Escribe el correo de la persona.',
					type: ApplicationCommandOptionType.String,
					required: true
				}
			]
		},
	]

	try {
		console.log('Started refreshing application (/) commands.');

		await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });

		console.log('Successfully reloaded application (/) commands.');
	} catch (error) {
		console.error(error)
	}
}

// FUNCION CUANDO EL CLIENTE RECIEN SE CONECTA
client.on(Events.ClientReady, async () => {
	console.log("Loged in:" + client.user.tag)

})


// FUNCION DE CUANDO SE CREA UNA INTERACCIÓN CON LA BARRA DE COMANDOS
client.on(Events.InteractionCreate, async interaction => {
	if (!interaction.isChatInputCommand()) return;

	// CREAR WIN PARA EL CHANNEL DE WINS
	if (interaction.commandName === 'win') {
		const channelWins = client.channels.cache.get("1223639404862505063")

		if (interaction.channelId != '1223639404862505063') {
			await interaction.reply({ content: "Recuerda que no puedes utilizar el bot en cualquier canal. Solo es posible utilizarlo en <#1223639404862505063>", flags: [MessageFlags.Ephemeral] })
			return;
		}

		const TotalQuery = interaction.options.get('total')
		const MessageQuery = interaction.options.get('mensaje')
		const InstagramQuery = interaction.options.get('Instagram')


		UpdateSupabaseTotal(TotalQuery?.value, supabase)

		await addWinToAirtable(interaction, TotalQuery?.value, InstagramQuery?.value)


		await channelWins.send(`<@${interaction.user.id}> se volvio loco! Saco una nueva WIN de **${TotalQuery.value}** 💰 \n\n **Mensaje:** \n ${MessageQuery.value} \n\n`)

		await interaction.reply({ content: "Tu mensaje se ha enviado correctamente! Felicitaciones por esa WIN 🥳", flags: [MessageFlags.Ephemeral] })

		return;
	}
})

client.on(Events.MessageCreate, async message => {
	let prefix = "&"

	if (message.content.startsWith(prefix)) {
		const args = message.content.slice(prefix.length).trim().split(/ +/);
		const command = args.shift().toLowerCase();

		if (command === 'newair') {
			try {
				const channelId = "1331700618158669965"
				const channel = client.channels.cache.get(channelId);

				await addWinToAirtable(channel, message)

			} catch (error) {
				message.reply('comando no reconocido!')
				console.log(error)
			}
		}
	}
})

// FUNCION DE CUANDO SE ENVIA UN NUEVO MENSAJE CON EL PREFIX PARA EL BOT
client.on(Events.GuildMemberAdd, async member => {

	// ACTUALIZAR MIEMBROS CHANNEL
	UpdateChannelMembers(client)

	//DAR LA BIENVENIDA
	const avatar = member.user.displayAvatarURL({ dynamic: true, size: 1024 })

	const WelcomeChannel = client.channels.cache.get("1212123795268182130");


	const embedWelcome = {
		color: 0xf4b112,
		title: "¡Bienvenido a Content Hub! 👋",
		description: `¡Le damos la bienvenida a <@${member.id}> a nuestra comunidad de **Content Hub!** \n Estamos más que contentos de que puedas formar parte de esta locura con nosotros.`,
		thumbnail: {
			url: avatar,
		},
		fields: [
			{
				name: '🚀 A por un hermoso aprendizaje y nuevas experiencias con gente con las mismas ganas de crecer.',
				value: 'Te deseamos lo mejor y cualquier duda, estamos para ayudarte. A darle con todo!'
			}
		],
		timestamp: new Date(),
		footer: {
			text: "Atte Equipo de Content HUB | 2025",
			icon_url: "https://media.discordapp.net/attachments/1197653255526826034/1331695327497027699/LOGO-V3.png?ex=67928d6b&is=67913beb&hm=4369d20011f7f573d406bed1da3c1d2359448bad2f8e3837de6efb0e5309896b&=&format=webp&quality=lossless&width=394&height=400"
		},
	};

	WelcomeChannel.send({ embeds: [embedWelcome] })

})

client.on(Events.GuildMemberRemove, async member => {
	// ACTUALIZAR MIEMBROS CHANNEL
	UpdateChannelMembers(client)
})

main();
client.login(process.env.TOKEN_DISCORD_BOT)
