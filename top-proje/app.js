const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const dataPath = path.join(__dirname, 'data', 'isimler.json');
if (!fs.existsSync('./data')) fs.mkdirSync('./data');
if (!fs.existsSync(dataPath)) fs.writeFileSync(dataPath, JSON.stringify([]));

// Gerçeklik kontrolü için yardımcı fonksiyon
function isimGercekMi(isim) {
    const sesliHarfler = "AEIİOÖUÜ";
    let sesliSayisi = 0;
    for (let harf of isim) {
        if (sesliHarfler.includes(harf)) sesliSayisi++;
    }
    // İsimde hiç sesli harf yoksa veya çok azsa (örn: "psdfgh") saçma kabul et
    if (sesliSayisi === 0 || (isim.length > 4 && sesliSayisi < 2)) return false;
    // Ardışık 4 sessiz harf geliyorsa muhtemelen saçmadır
    if (/[BCÇDFGĞHJKLMNPRSŞTVYZ]{4,}/.test(isim)) return false;
    return true;
}

app.get('/', (req, res) => {
    const gecmisSorgular = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    res.render('index', { gecmisSorgular });
});

app.post('/sorgula', (req, res) => {
    let isim = req.body.isim.trim().toUpperCase();
    if (isim) {
        let miktar = "0";
        if (isimGercekMi(isim) && isim.length >= 2) {
            // Gerçekçi bir Türkiye nüfus verisi simülasyonu
            miktar = (Math.floor(Math.random() * 950000) + 10).toLocaleString('tr-TR');
        }

        const yeniKayit = { 
            isim, 
            miktar, 
            tarih: new Date().toLocaleTimeString('tr-TR'),
            basari: miktar !== "0"
        };

        const veriler = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
        veriler.unshift(yeniKayit);
        fs.writeFileSync(dataPath, JSON.stringify(veriler.slice(0, 5), null, 2));
    }
    res.redirect('/');
});

app.listen(3000, '0.0.0.0', () => console.log("Sistem Hazir!"));