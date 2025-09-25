export async function UpdateSupabaseTotal(amount, supabase){
        try {
            // RECOJE EL VALOR TOTAL DE LA TABLA
            const {data} = await supabase.from(process.env.SUPABASE_NAME).select('total')

            // CREO LA VARIABLE PARA QUE RECOJA ESE VALOR
            let TotalAmount_First = null;
    
            // CREO UNA FUNCION QUE MAPEE ESE VALOR Y LO COLOQUE PARA ACTUALIZARLO
            if(data){
                await data?.map(({total}) => TotalAmount_First = total)
                await supabase?.from('content').update({total: TotalAmount_First + amount}).eq('id', 1).select()
            }
        } catch (error) {
            console.log(error)
        }
}

export async function getSupabaseTotal(supabase){
    const {data} = await supabase.from(process.env.SUPABASE_NAME).select('total')
    return data;
}