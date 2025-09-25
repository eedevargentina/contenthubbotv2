export async function UpdateChannelMembers(client){
    const Server = client.guilds.cache.get('1212123794769055776')
	const MembersChannel = client.channels.cache.get("1336874109069693020");

    if (MembersChannel) {
        const Members = Server.memberCount; // Obtiene el número total de miembros
        MembersChannel.setName(`👥┊Miembros: ${Members}`).catch(console.error); // Actualiza el nombre del canal
      } else {
        console.log("El canal 'Miembros' no existe.");
      }
}
