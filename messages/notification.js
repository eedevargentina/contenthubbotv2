export function MessageToAirtable(){
    return client.on(Events.MessageCreate, async message => {

	let prefix = "&"

    if(message.content.startsWith(prefix)){
        const args = message.content.slice(prefix.length).trim().split(/ +/);
        const command = args.shift().toLowerCase();

        if (command === 'sendnotification') {

            const channelId = "1332059272959234169"
            const channel = client.channels.cache.get(channelId);
			channel.send('**🚀 | ¡NUEVO CANAL DE NOTIFICACIONES!** \n En este canal recibiras las últimas novedades y notificaciones de la comunidad. Esten atentos a cada alerta que se avisará por este canal porque serán muy importantes. \n\n **🎓 A tener en cuenta:** \n- Por este mismo medio será posible avisar **clases, noticias relevantes y cosas indispensables.** Asi que estate atento a cada mensaje y no te pierdas ninguna noticia. \n- Recordá que cualquier inconveniete que surga, o demás el bot lo **estará avisando por este canal automaticamente.** \n- Se avisará además cuando <@754854406935019701> suba nuevos videos a sus redes sociales para **no perderse ningúna novedad de sus canales.** \n\n@everyone')

            const date = new Date()

            message.reply(`Mensaje enviado con éxito! \n Se ha enviado el día **${date.toLocaleDateString()}** a las **${date.toLocaleTimeString()}** a ${channel}`)
        } else {
            message.reply('Comando no reconocido.');
        }
    }
})
}