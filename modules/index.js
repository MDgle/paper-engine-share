// MADE by `node tools/modules.js` from the folders in modules/: never edit it. The modules the pages load (engine/modules.js), in order, and those that broke a rule.
window.PE_MODULES = {
 "ok": [
  {
   "id": "example_well",
   "name": "Well (example module)",
   "author": "example",
   "version": "1.0.0",
   "engine": "0.1",
   "says": "A well you draw water from, and thirst that water fixes.",
   "example": "Place a well and press A at it: you draw a bucket of water. Turn on Thirst in the Systems menu: thirst falls slowly while you play, and drinking a bucket from the Inventory fills it again. Events get two steps: Give buckets of water (a chest that holds two) and Take buckets of water (a gate that opens for one, and says so when you have none).",
   "files": [
    "well.js",
    "thirst.js"
   ],
   "adds": {
    "kinds": [
     "example_well"
    ],
    "systems": [
     "example_thirst"
    ],
    "steps": [
     "example_draw",
     "example_pour"
    ],
    "sections": [
     "example_water"
    ],
    "names": [
     "example_Water"
    ],
    "keys": [
     "example_water",
     "example_thirst"
    ]
   },
   "try": [
    {
     "kind": "example_well"
    }
   ]
  }
 ],
 "refused": []
};
