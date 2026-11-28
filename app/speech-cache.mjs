// Session memory only: bounded storage, no audio persisted on the device.
export class SpeechCache {
 constructor(maxEntries=12,maxBytes=4*1024*1024){this.entries=new Map();this.bytes=0;this.maxEntries=maxEntries;this.maxBytes=maxBytes}
 get(key){const value=this.entries.get(key);if(value){this.entries.delete(key);this.entries.set(key,value)}return value}
 put(key,blob){if(blob.size>this.maxBytes)return;const previous=this.entries.get(key);if(previous){this.bytes-=previous.size;this.entries.delete(key)}this.entries.set(key,blob);this.bytes+=blob.size;while(this.entries.size>this.maxEntries||this.bytes>this.maxBytes){const oldest=this.entries.keys().next().value;this.bytes-=this.entries.get(oldest).size;this.entries.delete(oldest)}}
 clear(){this.entries.clear();this.bytes=0}
}
