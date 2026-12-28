# /usr/bin/python3.12 tools/test-webkit-wrapper.py  (Ubuntu: apt install gir1.2-webkit2-4.1 python3-gi xvfb; run under xvfb-run -a)
# In WebKit a function put on navigator.mediaDevices itself is gone after a garbage collection: the object is rebuilt without it. That is
# why the first microphone fix passed in Chromium and failed on the iPhone (28 Dec). Here in a real WebKit: on the object it is lost,
# on MediaDevices.prototype it stays.
import gi, os, sys, threading, http.server
os.environ.update(WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS='1', WEBKIT_DISABLE_COMPOSITING_MODE='1', LIBGL_ALWAYS_SOFTWARE='1', no_proxy='localhost', NO_PROXY='localhost')
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, WebKit2, GLib
PAGE = b"""<script>var M=location.search==='?proto'?MediaDevices.prototype:navigator.mediaDevices,G=M.getUserMedia,n=0;
M.getUserMedia=function(q){return G.call(this,q);};M=null;
(function junk(){for(var i=0;i<60;i++){var a=[];for(var j=0;j<20000;j++)a.push({j:j,s:'x'+j});}
if(++n<40)setTimeout(junk,50);else document.title=/native code/.test(''+navigator.mediaDevices.getUserMedia)?'lost':'kept';})();</script>"""
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self): self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers(); self.wfile.write(PAGE)
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('localhost', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
got, want = {}, {'object': 'lost', 'proto': 'kept'}
for q in want:
    v = WebKit2.WebView(); v.get_settings().set_property('enable-media-stream', True)
    w = Gtk.Window(); w.add(v); w.show_all()
    def seen(v, _, q=q):
        if v.get_title() in ('lost', 'kept'):
            got[q] = v.get_title()
            if len(got) == len(want): Gtk.main_quit()
    v.connect('notify::title', seen); v.load_uri(f'http://localhost:{srv.server_port}/?{q}')
GLib.timeout_add_seconds(50, Gtk.main_quit); Gtk.main()
print(got, 'WebKit', WebKit2.get_major_version(), WebKit2.get_minor_version()); sys.exit(got != want)
