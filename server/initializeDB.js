// initializeDB.js - Will add initial application data to MongoDB database
// Run this script to test your schema
// Start the mongoDB service as a background process before running the script
// Pass URL of your mongoDB instance as first argument
// (e.g., mongodb://127.0.0.1:27017/fake_so)

const mongoose = require('mongoose');
const CommunityModel = require('./models/Community');
const PostModel = require('./models/Post');
const CommentModel = require('./models/Comment');
const LinkFlairModel = require('./models/linkflairs');

let userArgs = process.argv.slice(2);

if (!userArgs[0].startsWith('mongodb')) {
    console.log('ERROR: You need to specify a valid mongodb URL as the first argument');
    return
}

let mongoDB = userArgs[0];
mongoose.connect(mongoDB);
let db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

function createLinkFlair(linkFlairObj) {
    let newLinkFlairDoc = new LinkFlairModel({
        content: linkFlairObj.content,
    });
    return newLinkFlairDoc.save();
}

function createComment(commentObj) {
    let newCommentDoc = new CommentModel({
        content: commentObj.content,
        commentedBy: commentObj.commentedBy,
        commentedDate: commentObj.commentedDate,
        commentIDs: commentObj.commentIDs,
        postID: commentObj.postID
    });
    return newCommentDoc.save();
}

function createPost(postObj) {
    let newPostDoc = new PostModel({
        title: postObj.title,
        content: postObj.content,
        postedBy: postObj.postedBy,
        postedDate: postObj.postedDate,
        views: postObj.views,
        linkFlairID: postObj.linkFlairID,
        commentIDs: postObj.commentIDs,
        community: postObj.community
    });
    return newPostDoc.save();
}

function createCommunity(communityObj) {
    let newCommunityDoc = new CommunityModel({
        name: communityObj.name,
        description: communityObj.description,
        postIDs: communityObj.postIDs,
        startDate: communityObj.startDate,
        members: communityObj.members,
    });
    return newCommunityDoc.save();
}

async function initializeDB() {
    // Create communities first
    const community1 = {
        name: 'Am I the Jerk?',
        description: 'A practical application of the principles of justice.',
        postIDs: [],
        startDate: new Date('August 10, 2014 04:18:00'),
        members: ['rollo', 'shemp', 'catlady13', 'astyanax', 'trucknutz69'],
    };
    const community2 = {
        name: 'The History Channel',
        description: 'A fantastical reimagining of our past and present.',
        postIDs: [],
        startDate: new Date('May 4, 2017 08:32:00'),
        members: ['MarcoArelius', 'astyanax', 'outtheretruth47', 'bigfeet'],
    };
    
    let communityRef1 = await createCommunity(community1);
    let communityRef2 = await createCommunity(community2);

    // Create link flairs
    const linkFlair1 = {
        content: 'The jerkstore called...', 
    };
    const linkFlair2 = {
        content: 'Literal Saint',
    };
    const linkFlair3 = {
        content: 'They walk among us',
    };
    const linkFlair4 = {
        content: 'Worse than Hitler',
    };
    
    let linkFlairRef1 = await createLinkFlair(linkFlair1);
    let linkFlairRef2 = await createLinkFlair(linkFlair2);
    let linkFlairRef3 = await createLinkFlair(linkFlair3);
    let linkFlairRef4 = await createLinkFlair(linkFlair4);

    // Create posts
    const post1 = {
        title: 'AITJ: I parked my cybertruck in the handicapped spot to protect it from bitter, jealous losers.',
        content: 'Recently I went to the store in my brand new Tesla cybertruck. I know there are lots of haters out there, so I wanted to make sure my truck was protected. So I parked it so it overlapped with two of those extra-wide handicapped spots.  When I came out of the store with my beef jerky some Karen in a wheelchair was screaming at me.  So tell me prhreddit, was I the jerk?',
        linkFlairID: linkFlairRef1._id,
        postedBy: 'trucknutz69',
        postedDate: new Date('August 23, 2024 01:19:00'),
        views: 14,
        community: communityRef1._id
    };
    
    const post2 = {
        title: "Remember when this was a HISTORY channel?",
        content: 'Does anyone else remember when they used to show actual historical content on this channel and not just an endless stream of alien encounters, conspiracy theories, and cryptozoology? I do.\n\nBut, I am pretty sure I was abducted last night just as described in that show from last week, "Finding the Alien Within".  Just thought I\'d let you all know.',
        linkFlairID: linkFlairRef3._id,
        postedBy: 'MarcoArelius',
        postedDate: new Date('September 9, 2024 14:24:00'),
        views: 1023,
        community: communityRef2._id
    };
    
    let postRef1 = await createPost(post1);
    let postRef2 = await createPost(post2);

    // Create comments with post references
    const comment7 = {
        content: 'Generic poster slogan #42',
        commentIDs: [],
        commentedBy: 'bigfeet',
        commentedDate: new Date('September 10, 2024 09:43:00'),
        postID: postRef2._id
    };
    let commentRef7 = await createComment(comment7);
    
    const comment6 = {
        content: 'I want to believe.',
        commentIDs: [commentRef7._id],
        commentedBy: 'outtheretruth47',
        commentedDate: new Date('September 10, 2024 07:18:00'),
        postID: postRef2._id
    };
    let commentRef6 = await createComment(comment6);
    
    const comment5 = {
        content: 'The same thing happened to me. I guest this channel does still show real history.',
        commentIDs: [],
        commentedBy: 'bigfeet',
        commentedDate: new Date('September 09, 2024 017:03:00'),
        postID: postRef2._id
    };
    let commentRef5 = await createComment(comment5);
    
    const comment4 = {
        content: 'The truth is out there.',
        commentIDs: [commentRef6._id],
        commentedBy: "astyanax",
        commentedDate: new Date('September 10, 2024 6:41:00'),
        postID: postRef2._id
    };
    let commentRef4 = await createComment(comment4);
    
    const comment3 = {
        content: 'My brother in Christ, are you ok? Also, YTJ.',
        commentIDs: [],
        commentedBy: 'rollo',
        commentedDate: new Date('August 23, 2024 09:31:00'),
        postID: postRef1._id
    };
    let commentRef3 = await createComment(comment3);
    
    const comment2 = {
        content: 'Obvious rage bait, but if not, then you are absolutely the jerk in this situation. Please delete your Tron vehicle and leave is in peace.  YTJ.',
        commentIDs: [],
        commentedBy: 'astyanax',
        commentedDate: new Date('August 23, 2024 10:57:00'),
        postID: postRef1._id
    };
    let commentRef2 = await createComment(comment2);
    
    const comment1 = {
        content: 'There is no higher calling than the protection of Tesla products.  God bless you sir and God bless Elon Musk. Oh, NTJ.',
        commentIDs: [commentRef3._id],
        commentedBy: 'shemp',
        commentedDate: new Date('August 23, 2024 08:22:00'),
        postID: postRef1._id
    };
    let commentRef1 = await createComment(comment1);

    // Update posts with comments
    postRef1.commentIDs = [commentRef1._id, commentRef2._id];
    postRef2.commentIDs = [commentRef4._id, commentRef5._id];
    await postRef1.save();
    await postRef2.save();

    // Update communities with posts
    communityRef1.postIDs = [postRef1._id];
    communityRef2.postIDs = [postRef2._id];
    await communityRef1.save();
    await communityRef2.save();

    if (db) {
        db.close();
    }
    console.log("done");
}

initializeDB()
    .catch((err) => {
        console.log('ERROR: ' + err);
        console.trace();
        if (db) {
            db.close();
        }
    });

console.log('processing...');