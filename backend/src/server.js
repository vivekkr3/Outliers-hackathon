const {openDB}=require('./db');
const {createApp}=require('./app');
const db=openDB();
const port=Number(process.env.PORT||8000);
const server=createApp(db).listen(port,'127.0.0.1',()=>console.log(`Onboarding API: http://localhost:${port}/api/health`));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>{db.close();process.exit(0);}));