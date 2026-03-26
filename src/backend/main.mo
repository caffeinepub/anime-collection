import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Principal "mo:core/Principal";

import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  // User Profile Management
  public type UserProfile = {
    name : Text;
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

  // Anime Collection Management
  type Anime = {
    title : Text;
    description : Text;
    genre : Text;
    rating : Nat;
    status : Text;
    episodeCount : Nat;
    image : ?Storage.ExternalBlob;
    createdAt : Int;
  };

  module Anime {
    public func compare(a : Anime, b : Anime) : Order.Order {
      Text.compare(a.title, b.title);
    };
  };

  type AnimeInput = {
    title : Text;
    description : Text;
    genre : Text;
    rating : Nat;
    status : Text;
    episodeCount : Nat;
    image : ?Storage.ExternalBlob;
  };

  let animeCollection = Map.empty<Text, Anime>();

  func getAnimeInternal(animeId : Text) : Anime {
    switch (animeCollection.get(animeId)) {
      case (null) { Runtime.trap("Anime with id " # animeId # " does not exist.") };
      case (?anime) { anime };
    };
  };

  public shared ({ caller }) func addAnime(animeId : Text, anime : AnimeInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (animeCollection.containsKey(animeId)) {
      Runtime.trap("Anime with id " # animeId # " already exists.");
    };
    let newAnime : Anime = {
      anime with
      createdAt = Time.now();
    };
    animeCollection.add(animeId, newAnime);
  };

  public shared ({ caller }) func updateAnime(animeId : Text, anime : AnimeInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    if (not animeCollection.containsKey(animeId)) {
      Runtime.trap("Trying to update a non-existing anime");
    };
    animeCollection.add(
      animeId,
      {
        anime with
        createdAt = Time.now();
      },
    );
  };

  public shared ({ caller }) func deleteAnime(animeId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    ignore getAnimeInternal(animeId);
    animeCollection.remove(animeId);
  };

  public query ({ caller }) func getAnime(animeId : Text) : async Anime {
    getAnimeInternal(animeId);
  };

  public query ({ caller }) func listAnime() : async [Anime] {
    animeCollection.values().toArray().sort();
  };
};
