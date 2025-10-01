import Webcam from 'react-webcam'
import './App.css'
import { useEffect, useRef, useState } from 'react'
import * as cocoSsd from '@tensorflow-models/coco-ssd'
import * as tf from '@tensorflow/tfjs'


let interval;
const  App =() => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    startPrediction();
    return() =>{
      clearInterval(interval)
    }
  }, [])

  const startPrediction = async ()=> {
    const model = await cocoSsd.load();
    setLoading(false)

    

    // console.log('Predictions: ');
    // console.log(predictions);
    // console.log("model loaded");

    setInterval(() =>{
      detect(model)
    },100)
    
  }

  const detect = async(model) =>{
    if(webcamRef && webcamRef.current && webcamRef.current.video){
      const video = webcamRef.current.video;
      const videoWidth = video.videoWidth
      const videoHeight = video.videoHeight

      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      const predictions = await model.detect(video);

      const ctx = canvasRef.current.getContext("2d")
              
      drawMesh(predictions, ctx)
    }
  }

  const drawMesh = (predictions, ctx) => {
    predictions.forEach((prediction) =>{
      const [x, y, width, height] = prediction.bbox;
      const text = prediction.class

      ctx.strokeStyle = "green";
      ctx.font = "18px Arial"
      ctx.fillStyle = "green"
       ctx.fillText(text, x, y > 10 ? y - 5 : 10)
      ctx.rect(x, y, width, height)
      ctx.stroke();
    })
  }


  // In below chatGpt genrated code for debug previous 
//   const drawMesh = (predictions, ctx) => {
//   ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height) // clear previous drawings

//   predictions.forEach((prediction) => {
//     const [x, y, width, height] = prediction.bbox
//     const text = prediction.class

//     ctx.strokeStyle = "green"
//     ctx.lineWidth = 2
//     ctx.font = "18px Arial"
//     ctx.fillStyle = "green"

//     ctx.beginPath()
//     ctx.rect(x, y, width, height)
//     ctx.stroke()
//     ctx.fillText(text, x, y > 10 ? y - 5 : 10)
//   })
// }

  
  return (
    <div className='parentContainer'>
      <h1 className="appTitle">🎯Real-Time Object Detection</h1>
      {loading?<span>Loading Model...</span> : ""}
      <div className="videoWrapper">
        <Webcam ref={webcamRef} />
        <canvas ref={canvasRef}/>
        </div>
    </div>
  )
}

export default App
