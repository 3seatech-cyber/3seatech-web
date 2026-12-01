export async function scanQR(input){
 if(!('BarcodeDetector' in window))throw Error('Escaneo nativo no disponible; use lector QR externo o ingrese el código.');
 const detector=new BarcodeDetector({formats:['qr_code']});
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});
 const dialog=document.createElement('dialog'),video=document.createElement('video'),cancel=document.createElement('button');
 video.playsInline=true;video.muted=true;video.srcObject=stream;video.style.maxWidth='100%';cancel.textContent='Cancelar';dialog.append(video,cancel);document.body.append(dialog);
 let active=true;const close=()=>{active=false;stream.getTracks().forEach(t=>t.stop());dialog.remove()};cancel.onclick=close;dialog.oncancel=e=>{e.preventDefault();close()};
 try{dialog.showModal();await video.play();while(active){const codes=await detector.detect(video);if(codes.length){input.value=codes[0].rawValue;return;}await new Promise(r=>setTimeout(r,200));}}finally{close();}
}
export async function readExcel(file){
 const XLSX=await import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');
 const book=XLSX.read(await file.arrayBuffer());const rows=XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[0]],{defval:''});
 return rows.map(r=>({id:String(r.id),title:String(r.title),career:String(r.career),description:String(r.description||''),qr:String(r.qr||crypto.randomUUID())}));
}
