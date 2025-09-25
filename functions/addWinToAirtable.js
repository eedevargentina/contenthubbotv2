export async function addWinToAirtable(interaction, total, instagram) {
    const member = await interaction?.guild.members.fetch(interaction?.member.id);
    let RolDelUsuario = null;

    member.roles.cache
    .filter((role) => role.name !== "@everyone") // Opcional: filtrar el rol base
    .map((role) => RolDelUsuario = role.name);

    const avatarURL = interaction?.member.displayAvatarURL({
        dynamic: false, // gif si el user tiene uno animado
        size: 1024,    // resolución (puede ser 128, 256, 512, 1024, 2048, 4096)
    });

    const response = await fetch("https://hook.us1.make.com/lrfadf7khi4ogohokujb53jaemxgicr2", {
        method: "POST",
        body: JSON.stringify({
            id: interaction.member.id,
            avatar: avatarURL,
            username: interaction.member.username,
            instagram: `instagram.com/${instagram}`,
            rol: "Editor VIP",
            ingresos: total
        }),
        headers: {
            "Content-Type": "application/json"
        },
    })


    const data = await response.text(); // usar text() si no es JSON
    console.log(data); // "Accepted"
}
