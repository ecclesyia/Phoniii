use axum::{routing::get, Router};

#[tokio::main]
async fn main(){
    let app = Router::new()
        .route("/", get(|| async { "Phoniii Rust Server is alive! :3 "}));
    
    // adding server listener
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3001").await.unwrap();
    println!("Rust server is running on http://localhost:3001");

    axum::serve(listener, app).await.unwrap();
}