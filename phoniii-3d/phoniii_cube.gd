extends MeshInstance3D
var ws := WebSocketPeer.new()

func _ready():
	var err = ws.connect_to_url("ws://127.0.0.1:3001/ws")
	if err == OK:
		print("Connecting to Phonniii Server")
		
func _process(_delta):
	ws.poll()
	
	if ws.get_ready_state() == WebSocketPeer.STATE_OPEN:
		while ws.get_available_packet_count() > 0:
			var text = ws.get_packet().get_string_from_utf8()
			var data = JSON.parse_string(text)
			
			if typeof(data) == TYPE_DICTIONARY and data.has("x") and data.has("y"):
				rotation_degrees.y = (data["x"] - 50.0) * 1.5
				rotation_degrees.x = (data["y"] - 50.0) * 1.5
