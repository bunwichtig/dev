# Godot-Web-Export von Idesa

Erzeugt aus `E:\_DOKUMENTE\neues-spiel` mit Godot 4.8 (Preset "Web", Compatibility, ohne Threads).
Nicht von Hand bearbeiten, sondern neu exportieren und den Ordnerinhalt ersetzen.

`index.html` kommt aus der eigenen HTML-Hülle `idesa/godot-shell.html` (Startmenü und Lobby vor dem Spiel).
Damit sie beim Export erhalten bleibt: Datei im Godot-Projekt als `web/shell.html` ablegen und im Web-Preset
`HTML > Custom HTML Shell` auf `res://web/shell.html` stellen.
