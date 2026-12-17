import sharp from 'sharp'

for (const [file,width,padding] of [
  ['icon-192',192,0.15],['icon-512',512,0.15],['maskable',512,0.19],['apple-touch-icon',180,0.16]
]) {
  const symbol = await sharp('public/sun.png').resize(Math.round(width*(1-2*padding))).png().toBuffer()
  await sharp({create:{width,height:width,channels:3,background:'#fff4df'}})
    .composite([{input:symbol, gravity:'center'}])
    .png({palette:true,quality:95}).toFile('public/'+file+'.png')
}
