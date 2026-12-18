use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        State,
    },
    response::IntoResponse,
    routing::get,
    Router,
};
use tokio::sync::broadcast;

#[tokio::main]
async fn main(){
    let (tx, _rx) = broadcast::channel::<String>(100);

    let app = Router::new()
        .route("/", get(|| async {"Phoniii Rust server is alive! :3 "}))
        .route("/ws", get(ws_handler))
        .with_state(tx);    

    // adding server listener
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();
    println!("Rust server is running on http://localhost:3001");

    axum::serve(listener, app).await.unwrap();
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    State(tx):State<broadcast::Sender<String>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_socket(socket, tx))
}

async fn handle_socket(mut socket: WebSocket, tx: broadcast::Sender<String>){
    println!("New Websocket device connected!");
    let mut rx = tx.subscribe();

    loop {
        tokio::select! {
            Some(Ok(Message::Text(text))) = socket.recv() => {
                let _ = tx.send(text.to_string());
            }
            Ok(msg) = rx.recv() => {
                if socket.send(Message::Text(msg.into())).await.is_err() {
                    break; // device is disconnect...
                }
            }
            else => break,
        }
    }
    println!("Device disconnect");
}