import AccessControl "authorization/access-control";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Order "mo:core/Order";

actor {
  /// User & Authentication

  type User = {
    fullName : Text;
    email : Text;
    password : Text;
  };

  module User {
    public func compare(user1 : User, user2 : User) : Order.Order {
      switch (Text.compare(user1.email, user2.email)) {
        case (#equal) { Text.compare(user1.fullName, user2.fullName) };
        case (order) { order };
      };
    };
  };

  let users = Map.empty<Text, User>();

  let accessControlState = AccessControl.initState();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public type UserProfile = {
    fullName : Text;
    email : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func registerUser(fullName : Text, email : Text, password : Text) : async () {
    switch (users.get(email)) {
      case (null) {
        users.add(email, {
          fullName;
          email;
          password;
        });
      };
      case (?_) { Runtime.trap("User already exists") };
    };
  };

  public query ({ caller }) func authenticateUser(email : Text, password : Text) : async Bool {
    switch (users.get(email)) {
      case (null) { false };
      case (?user) { user.password == password };
    };
  };

  public query ({ caller }) func isEmailRegistered(email : Text) : async Bool {
    users.containsKey(email);
  };

  /// Lost & Found Items

  type Item = {
    id : Nat;
    itemName : Text;
    category : Text;
    location : Text;
    date : Time.Time;
    description : Text;
    contactInfo : Text;
    userName : Text;
    isLost : Bool; // True for lost items, false for found items
  };

  module Item {
    public func compare(item1 : Item, item2 : Item) : Order.Order {
      Int.compare(item1.id, item2.id);
    };
  };

  let items = Map.empty<Nat, Item>();
  var nextItemId = 0;

  public shared ({ caller }) func reportLostItem(
    itemName : Text,
    category : Text,
    location : Text,
    date : Time.Time,
    description : Text,
    contactInfo : Text,
    user : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can report lost items");
    };
    let id = nextItemId;
    items.add(id, {
      id;
      itemName;
      category;
      location;
      date;
      description;
      contactInfo;
      userName = user;
      isLost = true;
    });
    nextItemId += 1;
    id;
  };

  public shared ({ caller }) func reportFoundItem(
    itemName : Text,
    category : Text,
    location : Text,
    date : Time.Time,
    description : Text,
    contactInfo : Text,
    user : Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can report found items");
    };
    let id = nextItemId;
    items.add(id, {
      id;
      itemName;
      category;
      location;
      date;
      description;
      contactInfo;
      userName = user;
      isLost = false;
    });
    nextItemId += 1;
    id;
  };

  public query ({ caller }) func getItem(id : Nat) : async ?Item {
    items.get(id);
  };

  public query ({ caller }) func getAllItems() : async [Item] {
    items.values().toArray().sort();
  };

  public query ({ caller }) func getLostItems() : async [Item] {
    let lostIter = items.values().filter(
      func(item) {
        item.isLost;
      }
    );
    lostIter.toArray().sort();
  };

  public query ({ caller }) func getFoundItems() : async [Item] {
    let foundIter = items.values().filter(
      func(item) {
        not item.isLost;
      }
    );
    foundIter.toArray().sort();
  };

  public shared ({ caller }) func removeItem(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can remove items from records");
    };
    items.remove(id);
  };

  /// Matching System

  type MatchResult = {
    lostItem : Item;
    foundItem : Item;
    similarityScore : Float;
    isMatch : Bool;
  };

  module MatchResult {
    public func compareBySimilarity(match1 : MatchResult, match2 : MatchResult) : Order.Order {
      Float.compare(match2.similarityScore, match1.similarityScore);
    };
  };

  public query ({ caller }) func findMatchesForLostItem(lostItemId : Nat) : async [MatchResult] {
    let lostItem = switch (items.get(lostItemId)) {
      case (null) { Runtime.trap("Lost item not found") };
      case (?item) { item };
    };

    let threshold = 75.0;

    let foundItems = items.values().toArray().filter(
      func(item) {
        not item.isLost;
      }
    );

    let results = foundItems.map(
      func(foundItem) {
        {
          lostItem;
          foundItem;
          similarityScore = calculateSimilarity(lostItem, foundItem);
          isMatch = calculateSimilarity(lostItem, foundItem) >= threshold;
        };
      }
    );

    results.sort(MatchResult.compareBySimilarity);
  };

  public query ({ caller }) func findMatchesForFoundItem(foundItemId : Nat) : async [MatchResult] {
    let foundItem = switch (items.get(foundItemId)) {
      case (null) { Runtime.trap("Found item not found") };
      case (?item) { item };
    };

    let threshold = 75.0;

    let lostItems = items.values().toArray().filter(
      func(item) {
        item.isLost;
      }
    );

    let results = lostItems.map(
      func(lostItem) {
        {
          lostItem;
          foundItem;
          similarityScore = calculateSimilarity(lostItem, foundItem);
          isMatch = calculateSimilarity(lostItem, foundItem) >= threshold;
        };
      }
    );

    results.sort(MatchResult.compareBySimilarity);
  };

  func calculateSimilarity(item1 : Item, item2 : Item) : Float {
    let nameScore = if (item1.itemName == item2.itemName) { 100.0 } else {
      70.0;
    };
    let categoryScore = if (item1.category == item2.category) { 100.0 } else {
      60.0;
    };
    let locationScore = if (item1.location == item2.location) { 100.0 } else {
      80.0;
    };
    let descriptionScore = if (item1.description == item2.description) { 100.0 } else {
      50.0;
    };

    let totalScore = (nameScore * 0.4) + (categoryScore * 0.2) + (locationScore * 0.2) + (descriptionScore * 0.2);
    totalScore;
  };

  public query ({ caller }) func getAllMatches() : async [MatchResult] {
    let lostItems = items.values().toArray().filter(
      func(item) {
        item.isLost;
      }
    );

    let foundItems = items.values().toArray().filter(
      func(item) {
        not item.isLost;
      }
    );

    let threshold = 75.0;

    var matches : [MatchResult] = [];

    for (lostItem in lostItems.values()) {
      for (foundItem in foundItems.values()) {
        let match : MatchResult = {
          lostItem;
          foundItem;
          similarityScore = calculateSimilarity(lostItem, foundItem);
          isMatch = calculateSimilarity(lostItem, foundItem) >= threshold;
        };
        matches := matches.concat([match]);
      };
    };

    matches.sort(MatchResult.compareBySimilarity);
  };

  public query ({ caller }) func getUserItems(userName : Text) : async [Item] {
    // Users can only view their own items, admins can view any user's items
    let callerProfile = userProfiles.get(caller);
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);

    switch (callerProfile) {
      case (?profile) {
        if (profile.email != userName and not isAdmin) {
          Runtime.trap("Unauthorized: Can only view your own items");
        };
      };
      case (null) {
        if (not isAdmin) {
          Runtime.trap("Unauthorized: Only authenticated users can view items");
        };
      };
    };

    let userIter = items.values().filter(
      func(item) {
        item.userName == userName;
      }
    );
    userIter.toArray().sort();
  };
};
