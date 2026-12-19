const fs=require('fs'),crypto=require('crypto')
const [areas,detail]=Function(fs.readFileSync('geo.js','utf8')+'return [areas,naritaDetail]')()
const digest=data=>crypto.createHash('sha256').update(data).digest('hex')
const photos=[...areas.map(r=>r[4]),detail]
const approved=require('./reviewed.json')
photos.forEach((data,i)=>{
 if(digest(data)!==approved[i]) throw Error('Review aerial photo for mosaic masking before including it: '+i)
})
if(digest(fs.readFileSync('fine.js'))!=='8fcda22cb60176f14a16e05023a45b92c60f1e45bc8cc46a8cddec83f25e7cf9')throw Error('Review new detail imagery')
if(digest(fs.readFileSync('close.js'))!=='2c57e339d8b245671883c4ef57f61b710bb46c13a4a3ecdb33b5bf6a7c4b78b4')throw Error('Review near airport imagery')
