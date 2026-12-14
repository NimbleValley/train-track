type CrossingType = {
    'road': string,
    'name': string,
    'city': string,
    'milepost': number,
    'track-percent' : number,
};

type CrossingCircle = {
    'x': number,
    'y': number,
    'crossing': CrossingType,
}