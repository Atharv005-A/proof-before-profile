// Loaded only after the candidate consents to camera checks. Frames never leave this browser.
export async function loadVision(gaze:boolean) {
 const tf=await import('@tensorflow/tfjs-core');
 await import('@tensorflow/tfjs-backend-webgl'); await import('@tensorflow/tfjs-backend-cpu');
 try {await tf.setBackend('webgl');await tf.ready();}catch{await tf.setBackend('cpu');await tf.ready();}
 const coco=await import('@tensorflow-models/coco-ssd');
 const objects=await coco.load({base:'lite_mobilenet_v2'});
 let face:import('@mediapipe/tasks-vision').FaceLandmarker|null=null;
 if(gaze){try {const mp=await import('@mediapipe/tasks-vision');const files=await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm');face=await mp.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'VIDEO',numFaces:2,outputFaceBlendshapes:true});}catch{/* camera detection remains available even if gaze cannot load */}}
 return {objects,face};
}
export function redactedSnapshot(video:HTMLVideoElement,people:{bbox:[number,number,number,number]}[]):string|null {
 // No face is stored: completely cover every detected person, not just a possibly inaccurate face box.
 if(!people.length)return null;
 const canvas=document.createElement('canvas');canvas.width=480;canvas.height=Math.round(480*video.videoHeight/video.videoWidth);
 const ctx=canvas.getContext('2d');if(!ctx||!canvas.height)return null;
 ctx.drawImage(video,0,0,canvas.width,canvas.height);const scale=480/video.videoWidth;
 ctx.fillStyle='#111';for(const {bbox:[x,y,w,h]} of people)ctx.fillRect(Math.max(0,(x-20)*scale),Math.max(0,(y-20)*scale),(w+40)*scale,(h+40)*scale);
 const image=canvas.toDataURL('image/jpeg',0.55);return image.length<85000?image:null;
}
