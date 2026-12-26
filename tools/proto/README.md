# Player prototype (experiment)

Rigged footballers from Microsoft Rocketbox (MIT, licence beside this file), converted for the web. Not used by the game.
Run kit.py with a checkout of github.com/microsoft/Microsoft-Rocketbox; paths are at the top of conv.py.

`men.py` packs what the match uses (public/models/men): one body, 22 heads for players (a-v) and 3 older ones for the referee (x-z), each in three levels of detail. `python3 men.py` makes all, `python3 men.py c i` only those heads. It needs a clone of Microsoft-Rocketbox and `conv.py`, `zone.py`, `kit.py`, `fbx.py` beside it.

`clips.py` packs the recorded movements (moves.bin). `faces.bin` holds every face as a small map over the chart the heads share, so hair, face and features can come from different heads.
