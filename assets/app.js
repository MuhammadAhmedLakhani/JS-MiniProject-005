//Build 4 is the Quest Log, a to-do list that behaves like a real app.

// Data model
// { id: "a1", text: "Buy milk", done: false }


// Think first (fill in the right column)
// Situation	                                                      What should happen?
// Add " "	                                                          should be rejected
// Add "buy milk" when "Buy milk" already exists	                  should be flagged   
// Add a text with extra inner spaces: "a b"	                      should  be flagged
// Toggle or delete an id that doesn't exist	                          
// Edit a quest to blank text	
// Edit a quest to the same text it already has	
// Last done quest is deleted while the filter is done	
// Saved data holds one valid item and one broken one	
// Does the active filter survive a reload?	


// ===============================================================================================================================

// Stage 1: The logic, with no page (finish and test before any HTML)

// Write these pure functions. Each takes the current list and returns a new list.
//  They never change their input, and they never touch the page or storage:

// Function	Job
// addQuest(items, text, id)	normalize the text, refuse blanks and your duplicate rule, append
// toggleQuest(items, id)	flip done for one item
// removeQuest(items, id)	remove one item
// editQuest(items, id, text)	same rules as add, for an existing item
// clearDone(items)	drop all done items
// visible(items, filter)	filter by all, active, or done; an unknown filter acts like all
// remaining(items)	how many are not done

// A design point to notice: the id is passed in, it isn't created inside addQuest.
//  A function that invents its own random ids can't be tested with exact expectations.
//  This idea is called passing a dependency in, and it keeps the logic predictable.

// When nothing changes (a blank text, an unknown id), return the very same list,
//  so result === items tells the caller nothing happened. You used this in the Contact Book.

//===============================================================================================

// addQuest(items, text, id)	normalize the text, refuse blanks and your duplicate rule, append

const addQuest = (items, text, id) => {

     //normalizing text
     text = text.toLowerCase()

     // removing spaces
     text = text.trim();
     id = id.trim();
     if (text === "" || id === "") return items

     //duplicate rule
     if (items.some(elem => elem.id === id)) return items

     //copy original list 
     const copy = [...items, { id: id, text: text, done: false }]

     return copy
}
// const items = [
//      { id: "a1", text: "Buy milk", done: false },
//      { id: "a2", text: "Walk the dog", done: true },
//      { id: "a3", text: "Finish Quest Log", done: false },
// ];

// console.log(addQuest(items,"Build 4","b4"));


const toggleQuest = (items, id) => {

     //---- long approach but acceptable    

     // // deep copy
     // const list =  items.map(elem => ({...elem}));

     // const target = list.find(elem => elem.id === id)
     // target.done = !target.done

     // return list

     // --- recomended approach

     const list = items.map(elem => {
          return elem.id === id
               ?
               { ...elem, done: !elem.done } :
               elem
     })

     return list
}

// console.log(toggleQuest(items, "a3" ));
// console.log("items -->",items);


// removeQuest(items, id)	remove one item

const removeQuest = (items, id) => {
     // removing spaces
     id = id.trim();
     if (id === "") return items

     const updated = items.filter(elem => elem.id !== id)
     return updated;
}

// console.log(removeQuest(items,"a2"));

// console.log("items -->",items);





//-------------
// editQuest(items, id, text)	same rules as add, for an existing item

const editQuest = (items, id, text) => {
     // is check logic

     const idList = items.map(elem => elem.id);
     if (idList.includes(id) === false) return items

     const list = items.map(elem => {
          return elem.id === id ?
               { ...elem, text: text } :
               { ...elem }
     })
     return list
}
// console.log(editQuest(items,"a10","test text"));

//----clearDone(items)	drop all done items

const clearDone = (items) => {
     const list = items.filter(elem => {
          return elem.done !== true
     })
     return list
}

// console.log(clearDone(items));



//------------

// visible(items, filter)	filter by all, active, or done; an unknown filter acts like all

const visible = (items, filter) => {
     const filters = ["active", "all", "done"];

     // check filter

     filter = filter ?? "none";
     console.log(filter)

     let task = filters.find(elem => elem === filter.toLowerCase());
     //not present in options
     if (!task) task = "all"

     if (task === "all") {
          return items.map(elem => elem)
     }

     if (task === "active") {
          return clearDone(items)
     }
     if (task === "done")
          return items.filter(elem => elem.done === true)
}

// console.log(visible(items,"active"));

// const items = [
//   { id: "a1", text: "Buy milk", done: false },
//   { id: "a2", text: "Walk the dog", done: true },
//   { id: "a3", text: "Finish Quest Log", done: false },
// ];
// const ids = (list) => list.map((q) => q.id);

// console.log(ids(visible(items, "all")));        // ["a1","a2","a3"]
// console.log(ids(visible(items, "active")));     // ["a1","a3"]
// console.log(ids(visible(items, "done")));       // ["a2"]
// console.log(ids(visible(items, "banana")));     // ["a1","a2","a3"]
// console.log(ids(visible(items, undefined)));    // ["a1","a2","a3"]
// console.log(visible([], "done"));               // []
// console.log(items.length);                      // 3  (the input was not changed)
// console.log(visible(items, "done")[0] === items[1]);   // true: the same quest object, not a copy

// // ----
//remaining(items)	how many are not done

const remaining = (items) => {
     //calling clearDone(items)

     let statusArray = clearDone(items)

     //return remaining

     return statusArray.length
}
// console.log(remaining(items));



// ========================================= stage 2 ==================================================


// Stages

// 2a. State and cached elements. Create let items with your three seed quests and let filter = "all".
//  Select the page elements once, at the top. render() shouldn't query the page for things that never change.


const items = [
     { id: "a1", text: "Buy milk", done: false },
     { id: "a2", text: "Walk the dog", done: true },
     { id: "a3", text: "Finish Quest Log", done: false },
];

let filter = "all";

// selecting elements
let filters = document.querySelector("#filters");
let quests = document.querySelector("#quests");
let left = document.querySelector("#left");




// 2b. One row. Write buildRow(item). It returns an li that carries data-id,
//  a real checkbox (checked from done), the text, and a delete button. 
// Keep it separate from render(), so each function has one job. 
// A reference on different data, a playlist:

const buildRow = (item) => {
     //creating li
     let li = document.createElement("li");

     li.dataset.id = item.id;

     //creating checkbox 
     let input = document.createElement("input");
     input.type = "checkbox";

     //setting state of checkbox

     input.checked = item.done;

     //populating text
     const title = document.createElement("span");
     title.textContent = item.text;

     // creating delete buton

     let del = document.createElement("button");

     del.textContent = "Delete";

     li.append(input, title, del);

     return li
}

// 2c. The rows in render(). Call your visible(items, filter) 
// to decide which quests to draw. 
// Then build the rows and replace the list's contents.

quests.replaceChildren(...items.map(elem => buildRow(elem)));